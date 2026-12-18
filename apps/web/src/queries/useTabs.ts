import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Tab } from '@stash/shared'
import { supabase } from '../lib/supabase'
import type { MutationErrorOptions } from '../types/mutations'

type TabRow = {
  id: string
  stash_id: string
  user_id: string
  url: string
  title: string
  favicon: string | null
  is_golden: boolean
  added_at: string
  added_from: 'extension' | 'manual' | 'import'
  opened_at?: string | null
}

export function rowToTab(row: TabRow): Tab {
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

const STALE_DAYS = 14
const STALE_MS = STALE_DAYS * 24 * 60 * 60 * 1000

/** A non-golden tab untouched for 14+ days is "stale". */
export function isTabStale(tab: Tab): boolean {
  if (tab.isGolden) return false
  const last = new Date(tab.openedAt ?? tab.addedAt).getTime()
  return Date.now() - last > STALE_MS
}

export const tabKeys = {
  byStash: (stashId: string) => ['tabs', stashId] as const,
}

export function useTabs(stashId: string | null) {
  return useQuery({
    queryKey: tabKeys.byStash(stashId ?? ''),
    queryFn: async () => {
      if (!stashId) return []
      const { data, error } = await supabase
        .from('tabs')
        .select('*')
        .eq('stash_id', stashId)
        .order('added_at', { ascending: true })
      if (error) throw error
      return data.map(rowToTab)
    },
    enabled: !!stashId,
  })
}

interface AddTabVars {
  stashId: string
  userId: string
  url: string
  title: string
  addedFrom?: Tab['addedFrom']
}

export function useAddTab(options?: MutationErrorOptions<AddTabVars>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (vars: AddTabVars) => {
      const { data, error } = await supabase
        .from('tabs')
        .insert({
          stash_id: vars.stashId,
          user_id: vars.userId,
          url: vars.url,
          title: vars.title,
          added_from: vars.addedFrom ?? 'manual',
        })
        .select()
        .single()
      if (error) throw error
      return rowToTab(data)
    },
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: tabKeys.byStash(vars.stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}

export function useRemoveTab(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ tabId, stashId }: { tabId: string; stashId: string }) => {
      const { error } = await supabase.from('tabs').delete().eq('id', tabId)
      if (error) throw error
      return stashId
    },
    onSuccess: (stashId) =>
      qc.invalidateQueries({ queryKey: tabKeys.byStash(stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}

export function useToggleTabGolden(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      tabId,
      stashId,
      isGolden,
    }: {
      tabId: string
      stashId: string
      isGolden: boolean
    }) => {
      const { error } = await supabase
        .from('tabs')
        .update({ is_golden: isGolden })
        .eq('id', tabId)
      if (error) throw error
      return stashId
    },
    onSuccess: (stashId) =>
      qc.invalidateQueries({ queryKey: tabKeys.byStash(stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}

/** Stamp a tab as opened now — keeps it out of the stale sweep. */
export function useMarkTabOpened() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ tabId, stashId }: { tabId: string; stashId: string }) => {
      const { error } = await supabase
        .from('tabs')
        .update({ opened_at: new Date().toISOString() })
        .eq('id', tabId)
      if (error) throw error
      return stashId
    },
    onSuccess: (stashId) =>
      qc.invalidateQueries({ queryKey: tabKeys.byStash(stashId) }),
  })
}

/** Remove a set of stale tabs in one shot (golden links are never included). */
export function useSweepStaleTabs(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ tabIds, stashId }: { tabIds: string[]; stashId: string }) => {
      if (tabIds.length === 0) return stashId
      const { error } = await supabase.from('tabs').delete().in('id', tabIds)
      if (error) throw error
      return stashId
    },
    onSuccess: (stashId) =>
      qc.invalidateQueries({ queryKey: tabKeys.byStash(stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}
