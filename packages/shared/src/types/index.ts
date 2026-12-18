import type { RichDoc } from '../richDoc'

export type StashColor =
  | 'blue'
  | 'teal'
  | 'amber'
  | 'coral'
  | 'purple'
  | 'pink'
  | 'green'

export interface User {
  id: string
  email: string
  name: string
  avatarUrl?: string
  createdAt: string
}

export interface Stash {
  id: string
  userId: string
  name: string
  description?: string
  color: StashColor
  icon: string
  isArchived: boolean
  lastOpenedAt: string
  createdAt: string
  updatedAt: string
  /** Target date for this stash (YYYY-MM-DD) — drives the Deadline box countdown. */
  deadline?: string | null
  /** A note left for future-you when the session was parked. */
  parkedNote?: string | null
  /** When the session was parked. */
  parkedAt?: string | null
  /** Tab ids that were open at park time — reopened on "Resume session". */
  parkedTabIds?: string[] | null
  tabs?: Tab[]
  todos?: Todo[]
  scratchpad?: Scratchpad
  people?: Person[]
  timeEntries?: TimeEntry[]
}

export interface Tab {
  id: string
  stashId: string
  url: string
  title: string
  favicon?: string
  isGolden: boolean
  addedAt: string
  addedFrom: 'extension' | 'manual' | 'import'
  /** When the tab was last opened — drives "stale" dimming + 🧹 sweep. */
  openedAt?: string | null
}

export interface Todo {
  id: string
  stashId: string
  text: string
  isDone: boolean
  order: number
  createdAt: string
}

export interface Scratchpad {
  id: string
  stashId: string
  /** Flattened plaintext mirror of `contentJson` — search / export / CLI fallback. */
  content: string
  /** Rich ProseMirror/TipTap document — source of truth for the editor. Null on legacy rows. */
  contentJson?: RichDoc | null
  updatedAt: string
}

export interface Person {
  id: string
  stashId: string
  name: string
  role?: string
  email?: string
  avatarInitials: string
  avatarColor: StashColor
}

export interface TimeEntry {
  id: string
  stashId: string
  userId: string
  startedAt: string
  endedAt?: string
  durationSeconds?: number
}

export interface SharedStash {
  id: string
  stashId: string
  createdBy: string
  token: string
  type: 'snapshot' | 'live'
  permission: 'view' | 'copy' | 'edit'
  password?: string
  expiresAt?: string
  createdAt: string
}

export type BoxId = 'tabs' | 'todos' | 'scratchpad' | 'people' | 'time'

export interface BoxLayout {
  boxId: BoxId
  x: number
  y: number
  w: number
  h: number
  isVisible: boolean
}

export interface DashboardLayout {
  id: string
  stashId: string
  userId: string
  layout: BoxLayout[]
}
