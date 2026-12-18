export type {
  StashColor,
  User,
  Stash,
  Tab,
  Todo,
  Scratchpad,
  Person,
  TimeEntry,
  SharedStash,
  BoxId,
  BoxLayout,
  DashboardLayout,
} from './types/index'

export {
  MAX_GOLDEN_LINKS,
  AUTO_ARCHIVE_DAYS,
  ARCHIVE_WARNING_DAYS,
  MAX_TABS_PER_STASH,
  STASH_COLORS,
} from './constants'

export { formatDate, formatDuration, sleep, generateAvatarInitials } from './utils/index'

// Rich-text (ProseMirror/TipTap) doc helpers — used by the web editor + CLI.
export type { RichDoc, RichTextNode, RichMark } from './richDoc'
export { EMPTY_DOC, plainTextToDoc, docToPlainText, appendParagraph } from './richDoc'

// Supabase schema types — single source of truth for all three clients.
export type { Database, Json } from './database.types'
