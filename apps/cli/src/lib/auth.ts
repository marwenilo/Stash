import type { User } from '@supabase/supabase-js'
import { getSupabase } from './supabase'
import { fail } from './output'

/**
 * Resolve the signed-in user, or exit with a friendly message. getUser()
 * validates the token against the server and refreshes it via the file store
 * if needed.
 */
export async function requireUser(): Promise<User> {
  const { data, error } = await getSupabase().auth.getUser()
  if (error || !data.user) {
    fail('Not logged in. Run `stash login` first.')
  }
  return data.user
}
