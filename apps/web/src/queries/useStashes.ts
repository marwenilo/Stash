import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { StashColor } from '@stash/shared'
import type { Stash } from '@stash/shared'
import { supabase } from '../lib/supabase'
import type { MutationErrorOptions } from '../types/mutations'

// ── transform ──────────────────────────────────────────────────────────────

type StashRow = {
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
  deadline?: string | null
  parked_note?: string | null
  parked_at?: string | null
  parked_tab_ids?: string[] | null
}

export function rowToStash(row: StashRow): Stash {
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
    deadline: row.deadline ?? null,
    parkedNote: row.parked_note ?? null,
    parkedAt: row.parked_at ?? null,
    parkedTabIds: row.parked_tab_ids ?? null,
    tabs: [],
    todos: [],
  }
}

// ── keys ──────────────────────────────────────────────────────────────────

export const stashKeys = {
  all: ['stashes'] as const,
  list: () => [...stashKeys.all, 'list'] as const,
  detail: (id: string) => [...stashKeys.all, 'detail', id] as const,
}

// ── queries ───────────────────────────────────────────────────────────────

export function useStashById(id: string | null) {
  return useQuery({
    queryKey: stashKeys.detail(id ?? ''),
    queryFn: async () => {
      if (!id) return null
      const { data, error } = await supabase
        .from('stashes')
        .select('*')
        .eq('id', id)
        .maybeSingle()
      if (error) throw error
      return data ? rowToStash(data) : null
    },
    enabled: !!id,
  })
}

export function useStashes() {
  return useQuery({
    queryKey: stashKeys.list(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stashes')
        .select('*')
        .order('last_opened_at', { ascending: false })
      if (error) throw error
      return data.map(rowToStash)
    },
  })
}

// ── mutations ─────────────────────────────────────────────────────────────

interface CreateStashVars {
  name: string
  description?: string
  color: StashColor
  icon: string
  userId: string
}

export function useCreateStash() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (vars: CreateStashVars) => {
      const { data, error } = await supabase
        .from('stashes')
        .insert({
          user_id: vars.userId,
          name: vars.name,
          description: vars.description ?? null,
          color: vars.color,
          icon: vars.icon,
        })
        .select()
        .single()
      if (error) throw error
      return rowToStash(data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
  })
}

interface UpdateStashVars {
  id: string
  name: string
  description?: string
  color: StashColor
  icon: string
}

export function useUpdateStash() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (vars: UpdateStashVars) => {
      const { error } = await supabase
        .from('stashes')
        .update({
          name: vars.name,
          description: vars.description ?? null,
          color: vars.color,
          icon: vars.icon,
        })
        .eq('id', vars.id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
  })
}

export function useArchiveStash() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('stashes')
        .update({ is_archived: true })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
  })
}

export function useRestoreStash() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('stashes')
        .update({ is_archived: false })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
  })
}

export function useDeleteStash() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('stashes').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
  })
}

export function useTouchStash() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('stashes')
        .update({ last_opened_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
  })
}

// ── Obsidian: deadline ──────────────────────────────────────────────────────

export function useSetDeadline(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    // `deadline === null` clears it
    mutationFn: async (vars: { id: string; deadline: string | null }) => {
      const { error } = await supabase
        .from('stashes')
        .update({ deadline: vars.deadline })
        .eq('id', vars.id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}

// ── Obsidian: park / resume a session ───────────────────────────────────────

export function useParkSession(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (vars: { id: string; note: string | null; tabIds: string[] }) => {
      const { error } = await supabase
        .from('stashes')
        .update({
          parked_note: vars.note,
          parked_at: new Date().toISOString(),
          parked_tab_ids: vars.tabIds,
        })
        .eq('id', vars.id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}

export function useClearPark(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('stashes')
        .update({ parked_note: null, parked_at: null, parked_tab_ids: null })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: stashKeys.all }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}
