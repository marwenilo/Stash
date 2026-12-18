import { Link } from 'react-router'
import { motion } from 'motion/react'
import type { StashColor } from '@stash/shared'
import { AUTO_ARCHIVE_DAYS, ARCHIVE_WARNING_DAYS, MAX_GOLDEN_LINKS, MAX_TABS_PER_STASH } from '@stash/shared'
import { useStashes } from '../queries/useStashes'
import { useAuthContext } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useTheme } from '../context/ThemeContext'
import { getAccent } from '../lib/accent'

const SHORTCUTS: [string, string][] = [
  ['⌘K', 'Open search'],
  ['⌘1–9', 'Jump to stash'],
  ['↑↓', 'Navigate results'],
  ['↵', 'Open result'],
  ['ESC', 'Close overlays'],
]

const LIMITS: [string, string][] = [
  ['Auto-archive after', `${AUTO_ARCHIVE_DAYS} days`],
  ['Warning period', `${ARCHIVE_WARNING_DAYS} days`],
  ['Golden links per stash', String(MAX_GOLDEN_LINKS)],
  ['Max tabs per stash', String(MAX_TABS_PER_STASH)],
]

const CARD_LABEL = 'mb-3.5 text-[11px] font-bold uppercase tracking-[0.1em] text-t3'

function metaString(user: { user_metadata?: Record<string, unknown> } | null, key: string): string | undefined {
  const value: unknown = user?.user_metadata?.[key]
  return typeof value === 'string' ? value : undefined
}

export default function SettingsPage() {
  const { user, signOut } = useAuthContext()
  const { data: stashes = [] } = useStashes()
  const { theme } = useTheme()
  const toast = useToast()

  const activeCount = stashes.filter((s) => !s.isArchived).length
  const archivedCount = stashes.filter((s) => s.isArchived).length

  const fullName = metaString(user, 'full_name') ?? metaString(user, 'name')
  const displayName = fullName ?? user?.email ?? '—'
  const initials = (fullName ?? user?.email ?? 'S')
    .split(/[\s._-]+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const stats: { value: number; label: string; color: StashColor }[] = [
    { value: activeCount, label: 'Active stashes', color: 'blue' },
    { value: archivedCount, label: 'Archived', color: 'purple' },
    { value: MAX_GOLDEN_LINKS, label: 'Golden cap', color: 'amber' },
    { value: AUTO_ARCHIVE_DAYS, label: 'Auto-archive days', color: 'teal' },
  ]

  function handleExport() {
    const data = JSON.stringify({ stashes, exportedAt: new Date().toISOString() }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `stash-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Data exported', 'Check your downloads folder')
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-app">
      <header className="flex h-12 shrink-0 items-center gap-2.5 border-b border-line bg-nav px-5">
        <Link to="/dashboard" className="flex items-center gap-1.5 text-[13px] font-medium text-t3 transition-colors hover:text-t1">
          <span className="text-base leading-none">←</span> Dashboard
        </Link>
        <span className="flex-1" />
        <span className="select-none font-serif text-lg font-medium italic tracking-[-0.01em] text-t1">Stash</span>
      </header>

      <div className="flex flex-1 justify-center overflow-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="w-full max-w-[580px]"
        >
          {/* Profile hero */}
          <div className="mb-10 flex items-center gap-5">
            <div
              className="flex h-[72px] w-[72px] shrink-0 select-none items-center justify-center rounded-full text-[22px] font-bold text-[#0A0908]"
              style={{ background: 'linear-gradient(135deg,#38BDF8 0%,#C084FC 100%)', boxShadow: '0 0 32px rgba(192,132,252,0.25)' }}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="mb-0.5 truncate text-[22px] font-semibold tracking-[-0.025em] text-t1">{displayName}</h2>
              <p className="truncate text-[13px] text-t3">{user?.email ?? '—'}</p>
            </div>
            <button
              onClick={() => void signOut()}
              className="ml-auto shrink-0 rounded-[9px] border border-line px-4 py-[7px] text-xs font-medium text-t2 transition-colors hover:border-line-hover"
            >
              Sign out
            </button>
          </div>

          {/* Stats */}
          <div className="mb-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {stats.map(({ value, label, color }) => {
              const a = getAccent(color, theme)
              return (
                <div key={label} className="rounded-[14px] border border-line bg-surface px-[18px] py-4 transition-colors hover:border-line-hover">
                  <div
                    className="mb-1.5 font-serif text-[28px] font-bold leading-none tracking-[-0.03em]"
                    style={{ color: a.base, filter: `drop-shadow(0 0 8px ${a.glow})` }}
                  >
                    {value}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.06em] text-t3">{label}</div>
                </div>
              )
            })}
          </div>

          {/* Keyboard shortcuts */}
          <div className="mb-4 rounded-[14px] border border-line bg-surface px-5 py-[18px]">
            <h3 className={CARD_LABEL}>Keyboard shortcuts</h3>
            <div className="flex flex-col gap-2.5">
              {SHORTCUTS.map(([k, l]) => (
                <div key={k} className="flex items-center justify-between">
                  <span className="text-[13px] text-t2">{l}</span>
                  <kbd className="rounded-md border border-line bg-elevated px-2.5 py-[3px] text-[11px] text-t2">{k}</kbd>
                </div>
              ))}
            </div>
          </div>

          {/* Limits */}
          <div className="mb-4 rounded-[14px] border border-line bg-surface px-5 py-[18px]">
            <h3 className={CARD_LABEL}>Limits</h3>
            <div className="flex flex-col gap-2.5">
              {LIMITS.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-[13px] text-t2">{label}</span>
                  <span className="text-[13px] font-medium text-t1">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Your stashes */}
          <div className="mb-4 rounded-[14px] border border-line bg-surface px-5 py-[18px]">
            <h3 className={CARD_LABEL}>Your stashes</h3>
            {stashes.length === 0 ? (
              <p className="text-[13px] text-t4">No stashes yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {stashes.map((s) => {
                  const a = getAccent(s.color, theme)
                  return (
                    <div key={s.id} className="flex items-center gap-2.5">
                      <span
                        className="h-[7px] w-[7px] shrink-0 rounded-full"
                        style={{ background: a.base, boxShadow: s.isArchived ? 'none' : `0 0 6px ${a.glow}` }}
                      />
                      <span className={`flex-1 truncate text-[13px] ${s.isArchived ? 'text-t4' : 'text-t2'}`}>{s.name}</span>
                      {s.isArchived && (
                        <span className="rounded border border-line bg-elevated px-1.5 py-px text-[10px] text-t4">archived</span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Export */}
          <div className="mb-8 rounded-[14px] border border-line bg-surface px-5 py-[18px]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-t1">Export your data</p>
                <p className="mt-0.5 text-[11px] text-t4">Download all your stashes as JSON</p>
              </div>
              <button
                onClick={handleExport}
                className="shrink-0 rounded-[9px] border border-line bg-elevated px-4 py-2 text-xs font-semibold text-t2 transition-colors hover:border-line-hover"
              >
                Export JSON
              </button>
            </div>
          </div>

          {/* Sign out */}
          <button
            onClick={() => void signOut()}
            className="w-full rounded-[12px] border border-[color-mix(in_srgb,var(--danger)_25%,transparent)] py-[11px] text-[13px] font-medium text-danger transition-colors hover:bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]"
          >
            Sign out
          </button>
        </motion.div>
      </div>
    </div>
  )
}
