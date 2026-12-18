import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@stash/shared'
import { fileStorage } from './config'

export const WEB_APP_URL = process.env.STASH_WEB_APP_URL ?? 'http://localhost:5173'

let client: SupabaseClient<Database> | undefined

export function getSupabase(): SupabaseClient<Database> {
  if (client) return client
  const url = process.env.STASH_SUPABASE_URL
  const key = process.env.STASH_SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error(
      'Set STASH_SUPABASE_URL and STASH_SUPABASE_ANON_KEY to your Supabase project URL and publishable key (see apps/cli/.env.example).',
    )
  }
  client = createClient<Database>(url, key, {
    auth: {
      storage: fileStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  })
  return client
}
