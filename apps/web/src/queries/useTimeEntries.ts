import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export const timeEntryKeys = {
  byStash: (stashId: string) => ['time_entries', stashId] as const,
}

export function useRecordTimeEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      stashId,
      userId,
      startedAt,
      endedAt,
      durationSeconds,
    }: {
      stashId: string
      userId: string
      startedAt: string
      endedAt: string
      durationSeconds: number
    }) => {
      const { error } = await supabase.from('time_entries').insert({
        stash_id: stashId,
        user_id: userId,
        started_at: startedAt,
        ended_at: endedAt,
        duration_seconds: durationSeconds,
      })
      if (error) throw error
    },
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: timeEntryKeys.byStash(vars.stashId) }),
  })
}
