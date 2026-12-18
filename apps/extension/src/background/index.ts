// Chrome MV3 service worker.
// Receives the Supabase session handed off by the web-app content-script bridge
// and applies it to the shared (chrome.storage-backed) auth session, so the
// popup opens already signed in.
import { supabase } from '../lib/supabase'

interface SessionMessage {
  type: 'STASH_SESSION'
  session: { access_token: string; refresh_token: string } | null
}

function isSessionMessage(message: unknown): message is SessionMessage {
  return (
    typeof message === 'object' &&
    message !== null &&
    (message as { type?: unknown }).type === 'STASH_SESSION'
  )
}

async function applySession(message: SessionMessage): Promise<void> {
  const { data } = await supabase.auth.getSession()
  const current = data.session

  if (message.session) {
    // Already on this exact session — nothing to do (avoids refresh churn).
    if (current?.access_token === message.session.access_token) return
    const { error } = await supabase.auth.setSession({
      access_token: message.session.access_token,
      refresh_token: message.session.refresh_token,
    })
    if (error) console.error('[stash] setSession failed', error.message)
  } else if (current) {
    // Web app signed out → clear the extension's local session too.
    await supabase.auth.signOut({ scope: 'local' })
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Stash extension installed')
})

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (!isSessionMessage(message)) return undefined
  void applySession(message).then(
    () => sendResponse({ ok: true }),
    (err: unknown) => sendResponse({ ok: false, error: String(err) }),
  )
  return true // keep the message channel open for the async response
})
