import { requireUser } from '../lib/auth'
import { resolveStash } from '../lib/stash'
import { getSupabase } from '../lib/supabase'
import { c, fail, success } from '../lib/output'

export async function add(query: string, url: string, opts: { title?: string }): Promise<void> {
  const user = await requireUser()
  const stash = await resolveStash(query)

  // Dedupe by URL within the target stash.
  const { data: existing } = await getSupabase()
    .from('tabs')
    .select('id')
    .eq('stash_id', stash.id)
    .eq('url', url)
    .limit(1)
  if (existing && existing.length > 0) {
    console.log(c.dim('Already saved.'))
    return
  }

  const { error } = await getSupabase().from('tabs').insert({
    stash_id: stash.id,
    user_id: user.id,
    url,
    title: opts.title ?? url,
    added_from: 'manual',
  })
  if (error) return fail(error.message)
  success(`Added to ${stash.icon} ${c.bold(stash.name)}`)
}
