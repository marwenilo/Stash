import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { SharedStash } from '@stash/shared'
import { supabase } from '../lib/supabase'
import type { Database } from '@stash/shared'

/** Shape returned by the `get_shared_stash` RPC (see migration 004). */
export type SharedStashView = Database['public']['Functions']['get_shared_stash']['Returns']

type ShareRow = {
  id: string
  stash_id: string
  created_by: string
  token: string
  type: 'snapshot' | 'live'
  permission: 'view' | 'copy' | 'edit'
  password: string | null
  expires_at: string | null
  created_at: string
}

export function rowToShare(row: ShareRow): SharedStash {
  return {
    id: row.id,
    stashId: row.stash_id,
    createdBy: row.created_by,
    token: row.token,
    type: row.type,
    permission: row.permission,
    password: row.password ?? undefined,
    expiresAt: row.expires_at ?? undefined,
    createdAt: row.created_at,
  }
}

export const shareKeys = {
  byStash: (stashId: string) => ['shares', stashId] as const,
  byToken: (token: string) => ['shares', 'token', token] as const,
}

export function useShares(stashId: string | null) {
  return useQuery({
    queryKey: shareKeys.byStash(stashId ?? ''),
    queryFn: async () => {
      if (!stashId) return []
      const { data, error } = await supabase
        .from('shared_stashes')
        .select('*')
        .eq('stash_id', stashId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data.map(rowToShare)
    },
    enabled: !!stashId,
  })
}

/**
 * Public read of a shared stash via the token-scoped `get_shared_stash` RPC.
 * Works for logged-out visitors (anon has execute on the function). Pass the
 * password once the user enters it to unlock a password-protected share.
 */
export function useSharedStash(token: string | null, password: string | null) {
  return useQuery({
    queryKey: ['sharedStash', token, password],
    queryFn: async () => {
      if (!token) return null
      const { data, error } = await supabase.rpc('get_shared_stash', {
        p_token: token,
        p_password: password,
      })
      if (error) throw error
      return data
    },
    enabled: !!token,
  })
}

export function useShareByToken(token: string | null) {
  return useQuery({
    queryKey: shareKeys.byToken(token ?? ''),
    queryFn: async () => {
      if (!token) return null
      const { data, error } = await supabase
        .from('shared_stashes')
        .select('*')
        .eq('token', token)
        .maybeSingle()
      if (error) throw error
      return data ? rowToShare(data) : null
    },
    enabled: !!token,
  })
}

export function useCreateShare() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      stashId,
      createdBy,
      type,
      permission,
      password,
      expiresAt,
    }: {
      stashId: string
      createdBy: string
      type: 'snapshot' | 'live'
      permission: 'view' | 'copy' | 'edit'
      password?: string
      expiresAt?: string
    }) => {
      const token = crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      const { data, error } = await supabase
        .from('shared_stashes')
        .insert({
          stash_id: stashId,
          created_by: createdBy,
          token,
          type,
          permission,
          password: password ?? null,
          expires_at: expiresAt ?? null,
        })
        .select()
        .single()
      if (error) throw error
      return rowToShare(data)
    },
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: shareKeys.byStash(vars.stashId) }),
  })
}

export function useRevokeShare() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ shareId, stashId }: { shareId: string; stashId: string }) => {
      const { error } = await supabase
        .from('shared_stashes')
        .delete()
        .eq('id', shareId)
      if (error) throw error
      return stashId
    },
    onSuccess: (stashId) =>
      qc.invalidateQueries({ queryKey: shareKeys.byStash(stashId) }),
  })
}
