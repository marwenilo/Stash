import { requireUser } from '../lib/auth'
import { resolveStash } from '../lib/stash'
import { getSupabase } from '../lib/supabase'
import { c, fail, success } from '../lib/output'

export async function todo(query: string, words: string[]): Promise<void> {
  const user = await requireUser()
  const text = words.join(' ').trim()
  if (!text) return fail('Provide todo text, e.g. `stash todo work "ship the release"`.')

  const stash = await resolveStash(query)

  // Append at the end of the list.
  const { data: last } = await getSupabase()
    .from('todos')
    .select('order')
    .eq('stash_id', stash.id)
    .order('order', { ascending: false })
    .limit(1)
  const top = last?.[0]
  const nextOrder = top ? top.order + 1 : 0

  const { error } = await getSupabase().from('todos').insert({
    stash_id: stash.id,
    user_id: user.id,
    text,
    order: nextOrder,
  })
  if (error) return fail(error.message)
  success(`Todo added to ${stash.icon} ${c.bold(stash.name)}`)
}
