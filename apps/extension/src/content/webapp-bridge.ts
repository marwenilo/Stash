// Content script injected on the Stash web-app origin (see manifest matches).
// It lifts the logged-in Supabase session out of the web app's localStorage and
// hands the access/refresh tokens to the extension's service worker, which calls
// supabase.auth.setSession(). This is the "log in once on the web app, the
// extension follows" handoff. No imports — content scripts run as classic scripts.

interface HandoffTokens {
  access_token: string
  refresh_token: string
}

// supabase-js stores the session under `sb-<project-ref>-auth-token`. Large
// sessions are split into `…-auth-token.0`, `.1`, … chunks, so reassemble them.
function readRawSession(): string | null {
  const keys: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith('sb-') && /-auth-token(\.\d+)?$/.test(key)) keys.push(key)
  }
  if (keys.length === 0) return null

  const chunks = keys.filter((k) => /\.\d+$/.test(k))
  if (chunks.length > 0) {
    chunks.sort((a, b) => Number(a.split('.').pop()) - Number(b.split('.').pop()))
    return chunks.map((k) => localStorage.getItem(k) ?? '').join('')
  }
  const [first] = keys
  return first === undefined ? null : localStorage.getItem(first)
}

function currentTokens(): HandoffTokens | null {
  const raw = readRawSession()
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    const session = extractSession(parsed)
    if (session && session.access_token && session.refresh_token) {
      return { access_token: session.access_token, refresh_token: session.refresh_token }
    }
  } catch {
    return null
  }
  return null
}

// Handles both the modern shape (session at the top level) and the older
// `{ currentSession: {...} }` wrapper.
function extractSession(parsed: unknown): { access_token?: string; refresh_token?: string } | null {
  if (typeof parsed !== 'object' || parsed === null) return null
  const obj = parsed as Record<string, unknown>
  if (typeof obj.access_token === 'string') return obj as { access_token: string; refresh_token?: string }
  if (typeof obj.currentSession === 'object' && obj.currentSession !== null) {
    return obj.currentSession as { access_token?: string; refresh_token?: string }
  }
  return null
}

function postSession(): void {
  const session = currentTokens()
  try {
    const pending = chrome.runtime.sendMessage({ type: 'STASH_SESSION', session })
    // Swallow "receiving end does not exist" while the worker is asleep/reloading.
    if (pending && typeof pending.catch === 'function') pending.catch(() => {})
  } catch {
    // Extension context invalidated (e.g. reloaded during dev) — ignore.
  }
}

let lastSerialized = JSON.stringify(currentTokens())
postSession()

// Cross-tab login/logout fires `storage`; same-tab changes don't, so also poll.
window.addEventListener('storage', () => {
  const serialized = JSON.stringify(currentTokens())
  if (serialized !== lastSerialized) {
    lastSerialized = serialized
    postSession()
  }
})

setInterval(() => {
  const serialized = JSON.stringify(currentTokens())
  if (serialized !== lastSerialized) {
    lastSerialized = serialized
    postSession()
  }
}, 2000)
