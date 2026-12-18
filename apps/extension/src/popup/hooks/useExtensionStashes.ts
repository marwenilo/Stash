import { useCallback, useEffect, useState } from 'react'
import type { Stash, StashColor, Tab } from '@stash/shared'
import { supabase } from '../../lib/supabase'

// Row → model mappers mirror apps/web/src/queries/{useStashes,useTabs}.ts so the
// two clients never diverge on shape.
interface StashRow {
  id: string
  user_id: string
  name: string
  description: string | null
  color: string
  icon: string
  is_archived: boolean
  last_opened_at: string
  created_at: string
  updated_at: string
}

interface TabRow {
  id: string
  stash_id: string
  url: string
  title: string
  favicon: string | null
  is_golden: boolean
  added_at: string
  added_from: 'extension' | 'manual' | 'import'
  opened_at: string | null
}

function rowToStash(row: StashRow): Stash {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description ?? undefined,
    color: row.color as StashColor,
    icon: row.icon,
    isArchived: row.is_archived,
    lastOpenedAt: row.last_opened_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    tabs: [],
  }
}

function rowToTab(row: TabRow): Tab {
  return {
    id: row.id,
    stashId: row.stash_id,
    url: row.url,
    title: row.title,
    favicon: row.favicon ?? undefined,
    isGolden: row.is_golden,
    addedAt: row.added_at,
    addedFrom: row.added_from,
    openedAt: row.opened_at ?? null,
  }
}

export interface ExtensionStashesState {
  stashes: Stash[]
  loading: boolean
  error: string | null
  saveTabsToStash: (stashId: string, tabs: Tab[]) => Promise<void>
  removeTabFromStash: (stashId: string, tabId: string) => Promise<void>
  reload: () => Promise<void>
}

export function useExtensionStashes(userId: string | null): ExtensionStashesState {
  const [stashes, setStashes] = useState<Stash[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!userId) {
      setStashes([])
      setLoading(false)
      return
    }
    setLoading(true)
    const { data: stashRows, error: stashErr } = await supabase
      .from('stashes')
      .select('*')
      .eq('is_archived', false)
      .order('last_opened_at', { ascending: false })
    if (stashErr) {
      setError(stashErr.message)
      setLoading(false)
      return
    }

    const ids = stashRows.map((r) => r.id)
    const tabsByStash = new Map<string, Tab[]>()
    if (ids.length > 0) {
      const { data: tabRows, error: tabErr } = await supabase
        .from('tabs')
        .select('*')
        .in('stash_id', ids)
        .order('added_at', { ascending: true })
      if (tabErr) {
        setError(tabErr.message)
        setLoading(false)
        return
      }
      for (const row of tabRows) {
        const tab = rowToTab(row)
        const list = tabsByStash.get(tab.stashId) ?? []
        list.push(tab)
        tabsByStash.set(tab.stashId, list)
      }
    }

    setStashes(stashRows.map((r) => ({ ...rowToStash(r), tabs: tabsByStash.get(r.id) ?? [] })))
    setError(null)
    setLoading(false)
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])

  const saveTabsToStash = useCallback(
    async (stashId: string, newTabs: Tab[]) => {
      if (!userId) return
      const existing = stashes.find((s) => s.id === stashId)?.tabs ?? []
      // Dedupe by URL against what's already saved in the target stash.
      const toInsert = newTabs.filter((nt) => !existing.some((et) => et.url === nt.url))
      if (toInsert.length === 0) return

      const { error: insertErr } = await supabase.from('tabs').insert(
        toInsert.map((t) => ({
          stash_id: stashId,
          user_id: userId,
          url: t.url,
          title: t.title,
          favicon: t.favicon ?? null,
          added_from: 'extension' as const,
        })),
      )
      if (insertErr) {
        setError(insertErr.message)
        throw insertErr
      }
      await load()
    },
    [userId, stashes, load],
  )

  const removeTabFromStash = useCallback(async (stashId: string, tabId: string) => {
    const { error: deleteErr } = await supabase.from('tabs').delete().eq('id', tabId)
    if (deleteErr) {
      setError(deleteErr.message)
      throw deleteErr
    }
    setStashes((prev) =>
      prev.map((s) =>
        s.id === stashId ? { ...s, tabs: (s.tabs ?? []).filter((t) => t.id !== tabId) } : s,
      ),
    )
  }, [])

  return { stashes, loading, error, saveTabsToStash, removeTabFromStash, reload: load }
}
