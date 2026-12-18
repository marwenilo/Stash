import { requireUser } from '../lib/auth'
import { getSupabase } from '../lib/supabase'
import { c, fail } from '../lib/output'

export async function list(opts: { all?: boolean }): Promise<void> {
  await requireUser()

  const query = getSupabase()
    .from('stashes')
    .select('id, name, icon, is_archived, last_opened_at')
    .order('last_opened_at', { ascending: false })

  const { data, error } = await (opts.all ? query : query.eq('is_archived', false))
  if (error) return fail(error.message)
  if (!data || data.length === 0) {
    console.log(c.dim('No stashes yet. Create one in the web app.'))
    return
  }

  for (const s of data) {
    const archived = s.is_archived ? c.dim(' (archived)') : ''
    console.log(`${s.icon}  ${c.bold(s.name)}${archived}  ${c.dim(s.id)}`)
  }
}
