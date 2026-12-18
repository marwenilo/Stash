import { createClient } from '@supabase/supabase-js'
import type { Database } from '@stash/shared'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

// supabase-js persists the auth session through this adapter. Backing it with
// chrome.storage.local (instead of the default localStorage) means the popup
// and the background service worker — separate JS contexts — read and write the
// same session, so a sign-in handed off to either is visible to both.
const chromeStorageAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    const result = await chrome.storage.local.get(key)
    const value = result[key]
    return typeof value === 'string' ? value : null
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await chrome.storage.local.set({ [key]: value })
  },
  removeItem: async (key: string): Promise<void> => {
    await chrome.storage.local.remove(key)
  },
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: chromeStorageAdapter,
    persistSession: true,
    autoRefreshToken: true,
    // The extension never receives a session via a URL fragment — it comes from
    // the web-app handoff (see src/content/webapp-bridge.ts).
    detectSessionInUrl: false,
  },
})
