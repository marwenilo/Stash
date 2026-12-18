import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'

export interface ExtensionAuthState {
  user: User | null
  loading: boolean
}

const AUTH_KEY_RE = /^sb-.*-auth-token(\.\d+)?$/

/**
 * Reads the session handed off from the web app (stored in chrome.storage by the
 * background worker) and tracks sign-in/out while the popup is open.
 */
export function useExtensionAuth(): ExtensionAuthState {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user ?? null)
    })

    // If the handoff lands (or clears) while the popup is open, re-read it.
    function handleStorageChange(
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ): void {
      if (area !== 'local') return
      if (!Object.keys(changes).some((k) => AUTH_KEY_RE.test(k))) return
      supabase.auth.getSession().then(({ data }) => {
        if (mounted) setUser(data.session?.user ?? null)
      })
    }
    chrome.storage.onChanged.addListener(handleStorageChange)

    return () => {
      mounted = false
      sub.subscription.unsubscribe()
      chrome.storage.onChanged.removeListener(handleStorageChange)
    }
  }, [])

  return { user, loading }
}
