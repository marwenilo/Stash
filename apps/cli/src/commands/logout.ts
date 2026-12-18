import { getSupabase } from '../lib/supabase'
import { clearSession } from '../lib/config'
import { success } from '../lib/output'

export async function logout(): Promise<void> {
  try {
    await getSupabase().auth.signOut({ scope: 'local' })
  } catch {
    // Ignore — we clear the local store regardless.
  }
  clearSession()
  success('Logged out.')
}
