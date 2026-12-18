import { homedir } from 'node:os'
import { join } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'

export const CONFIG_DIR = join(homedir(), '.stash')
const STORE_FILE = join(CONFIG_DIR, 'session.json')

function readStore(): Record<string, string> {
  try {
    // Parsed JSON of a string→string map we wrote ourselves.
    return JSON.parse(readFileSync(STORE_FILE, 'utf8')) as Record<string, string>
  } catch {
    return {}
  }
}

function writeStore(store: Record<string, string>): void {
  mkdirSync(CONFIG_DIR, { recursive: true })
  writeFileSync(STORE_FILE, JSON.stringify(store), { mode: 0o600 })
}

/**
 * File-backed storage adapter for supabase-js. Persists the session to
 * ~/.stash/session.json (mode 600) so it survives between CLI invocations and
 * token refreshes are written back automatically.
 */
export const fileStorage = {
  getItem(key: string): string | null {
    return readStore()[key] ?? null
  },
  setItem(key: string, value: string): void {
    const store = readStore()
    store[key] = value
    writeStore(store)
  },
  removeItem(key: string): void {
    const store = readStore()
    delete store[key]
    writeStore(store)
  },
}

export function clearSession(): void {
  if (existsSync(STORE_FILE)) rmSync(STORE_FILE)
}
