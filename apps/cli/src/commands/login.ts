import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import { getSupabase, WEB_APP_URL } from '../lib/supabase'
import { c, success, fail } from '../lib/output'

interface CliToken {
  access_token: string
  refresh_token: string
}

function isCliToken(v: unknown): v is CliToken {
  if (typeof v !== 'object' || v === null) return false
  const o = v as Record<string, unknown> // narrowing for property access
  return typeof o.access_token === 'string' && typeof o.refresh_token === 'string'
}

export async function login(): Promise<void> {
  console.log(
    `Open ${c.cyan(`${WEB_APP_URL}/cli-auth`)} in your browser, sign in, and copy the code shown there.`,
  )
  const rl = createInterface({ input: stdin, output: stdout })
  const code = (await rl.question('Paste code: ')).trim()
  rl.close()
  if (!code) fail('No code provided.')

  let token: CliToken
  try {
    const parsed: unknown = JSON.parse(Buffer.from(code, 'base64').toString('utf8'))
    if (!isCliToken(parsed)) throw new Error('bad shape')
    token = parsed
  } catch {
    return fail('Invalid code. Copy the full code from the /cli-auth page and try again.')
  }

  const { data, error } = await getSupabase().auth.setSession({
    access_token: token.access_token,
    refresh_token: token.refresh_token,
  })
  if (error || !data.user) {
    return fail(`Login failed: ${error?.message ?? 'no session returned'}`)
  }
  success(`Logged in as ${c.bold(data.user.email ?? data.user.id)}`)
}
