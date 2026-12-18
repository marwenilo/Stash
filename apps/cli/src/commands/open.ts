import { spawn } from 'node:child_process'
import { platform } from 'node:process'
import { requireUser } from '../lib/auth'
import { resolveStash } from '../lib/stash'
import { getSupabase } from '../lib/supabase'
import { c, fail, success } from '../lib/output'

function openUrl(url: string): void {
  // rundll32 (not `cmd /c start`) so the URL is passed verbatim — `cmd` would
  // treat `&` in query strings as a command separator and mangle the URL.
  const cmd = platform === 'win32' ? 'rundll32' : platform === 'darwin' ? 'open' : 'xdg-open'
  const args = platform === 'win32' ? ['url.dll,FileProtocolHandler', url] : [url]
  spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref()
}

export async function open(query: string, opts: { print?: boolean }): Promise<void> {
  await requireUser()
  const stash = await resolveStash(query)

  const { data, error } = await getSupabase()
    .from('tabs')
    .select('url, title')
    .eq('stash_id', stash.id)
    .order('added_at', { ascending: true })
  if (error) return fail(error.message)

  const tabs = data ?? []
  if (tabs.length === 0) {
    console.log(c.dim(`${stash.icon} ${stash.name} has no saved tabs.`))
    return
  }

  if (opts.print) {
    for (const t of tabs) console.log(`${t.title}\n  ${c.cyan(t.url)}`)
    return
  }

  for (const t of tabs) openUrl(t.url)
  await getSupabase().from('stashes').update({ last_opened_at: new Date().toISOString() }).eq('id', stash.id)
  success(`Opened ${tabs.length} tab${tabs.length !== 1 ? 's' : ''} from ${stash.icon} ${c.bold(stash.name)}`)
}
