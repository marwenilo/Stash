import { useQuery } from '@tanstack/react-query'
import type { Person, StashColor } from '@stash/shared'
import { supabase } from '../lib/supabase'

type PersonRow = {
  id: string
  stash_id: string
  user_id: string
  name: string
  role: string | null
  email: string | null
  avatar_initials: string
  avatar_color: string
}

export function rowToPerson(row: PersonRow): Person {
  return {
    id: row.id,
    stashId: row.stash_id,
    name: row.name,
    role: row.role ?? undefined,
    email: row.email ?? undefined,
    avatarInitials: row.avatar_initials,
    avatarColor: row.avatar_color as StashColor,
  }
}

export const peopleKeys = {
  byStash: (stashId: string) => ['people', stashId] as const,
}

export function usePeople(stashId: string | null) {
  return useQuery({
    queryKey: peopleKeys.byStash(stashId ?? ''),
    queryFn: async () => {
      if (!stashId) return []
      const { data, error } = await supabase
        .from('people')
        .select('*')
        .eq('stash_id', stashId)
        .order('name', { ascending: true })
      if (error) throw error
      return data.map(rowToPerson)
    },
    enabled: !!stashId,
  })
}
