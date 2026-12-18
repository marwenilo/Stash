import { getSupabase } from './supabase'
import { fail } from './output'

export interface StashRef {
  id: string
  name: string
  icon: string
}

/**
 * Resolve a user-supplied stash reference (exact id, exact name, or unique
 * name substring) against the caller's non-archived stashes. Exits with a
 * helpful message on no/ambiguous match.
 */
export async function resolveStash(query: string): Promise<StashRef> {
  const { data, error } = await getSupabase()
    .from('stashes')
    .select('id, name, icon')
    .eq('is_archived', false)
  if (error) return fail(error.message)

  const stashes = data ?? []
  if (stashes.length === 0) return fail('No stashes found. Create one in the web app.')

  const q = query.toLowerCase()
  const byId = stashes.find((s) => s.id === query)
  const exact = stashes.find((s) => s.name.toLowerCase() === q)
  const partial = stashes.filter((s) => s.name.toLowerCase().includes(q))
  const match = byId ?? exact ?? (partial.length === 1 ? partial[0] : undefined)

  if (!match) {
    if (partial.length > 1) {
      return fail(
        `"${query}" matches multiple stashes: ${partial.map((s) => s.name).join(', ')}. Be more specific.`,
      )
    }
    return fail(`No stash matching "${query}".`)
  }
  return { id: match.id, name: match.name, icon: match.icon }
}
