import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Json, RichDoc, Scratchpad } from '@stash/shared'
import { supabase } from '../lib/supabase'
import type { MutationErrorOptions } from '../types/mutations'

type ScratchpadRow = {
  id: string
  stash_id: string
  user_id: string
  content: string
  content_json: Json | null
  updated_at: string
}

function isRichDoc(value: unknown): value is RichDoc {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    value.type === 'doc' &&
    'content' in value &&
    Array.isArray(value.content)
  )
}

export function toJson(value: unknown): Json {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (Array.isArray(value)) return value.map((item) => toJson(item))
  if (typeof value === 'object') {
    const out: { [key: string]: Json } = {}
    for (const [key, item] of Object.entries(value)) {
      if (item === undefined || typeof item === 'function' || typeof item === 'symbol') continue
      out[key] = toJson(item)
    }
    return out
  }
  return null
}

export function rowToScratchpad(row: ScratchpadRow): Scratchpad {
  return {
    id: row.id,
    stashId: row.stash_id,
    content: row.content,
    contentJson: isRichDoc(row.content_json) ? row.content_json : null,
    updatedAt: row.updated_at,
  }
}

export const scratchpadKeys = {
  byStash: (stashId: string) => ['scratchpad', stashId] as const,
}

export function useScratchpad(stashId: string | null) {
  return useQuery({
    queryKey: scratchpadKeys.byStash(stashId ?? ''),
    queryFn: async (): Promise<Scratchpad | null> => {
      if (!stashId) return null
      const { data, error } = await supabase
        .from('scratchpads')
        .select('*')
        .eq('stash_id', stashId)
        .maybeSingle()
      if (error) throw error
      return data ? rowToScratchpad(data) : null
    },
    enabled: !!stashId,
  })
}

export function useUpsertScratchpad(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      stashId,
      userId,
      content,
      contentJson,
    }: {
      stashId: string
      userId: string
      content: string
      contentJson: RichDoc
    }) => {
      const { error } = await supabase.from('scratchpads').upsert(
        { stash_id: stashId, user_id: userId, content, content_json: toJson(contentJson) },
        { onConflict: 'stash_id' },
      )
      if (error) throw error
    },
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: scratchpadKeys.byStash(vars.stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}
