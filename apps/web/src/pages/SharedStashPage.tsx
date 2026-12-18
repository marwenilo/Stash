import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'motion/react'
import type { StashColor } from '@stash/shared'
import { useSharedStash } from '../queries/useShares'
import { useImportStash } from '../hooks/useImportStash'
import { useTheme } from '../context/ThemeContext'
import { getAccent, accentVars, GOLDEN } from '../lib/accent'

function expiryLabel(expiresAt: string | null): string {
  if (!expiresAt) return ''
  const diff = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000)
  if (diff <= 0) return 'expired'
  return `expires in ${diff} day${diff !== 1 ? 's' : ''}`
}

function faviconFor(url: string): string {
  try {
    return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`
  } catch {
    return ''
  }
}

export default function SharedStashPage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const importStash = useImportStash()

  const [passwordInput, setPasswordInput] = useState('')
  const [submittedPassword, setSubmittedPassword] = useState<string | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copying' | 'success'>('idle')

  const { data, isLoading, isFetching } = useSharedStash(token ?? null, submittedPassword)

  if (isLoading) {
    return <Centered>Loading…</Centered>
  }

  if (!data || !data.found) {
    return <ErrorState title="Link not found" message="This share link doesn’t exist, was revoked, or has expired." />
  }

  // Password gate — content stays server-side until the password validates.
  if (data.requiresPassword && !data.unlocked) {
    function handleUnlock() {
      setSubmittedPassword(passwordInput)
      setAttempted(true)
    }
    const showError = attempted && !isFetching
    return (
      <div className="flex min-h-screen items-center justify-center bg-app px-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-sm rounded-[20px] border border-line-hover bg-modal p-8 shadow-[var(--shadow-modal)]"
        >
          <div className="mb-6 flex items-center gap-3">
            <span className="text-2xl">🔒</span>
            <div>
              <p className="font-medium text-t1">Password protected</p>
              <p className="text-xs text-t3">Enter the password to view this stash.</p>
            </div>
          </div>
          <input
            autoFocus
            type="password"
            value={passwordInput}
            onChange={(e) => {
              setPasswordInput(e.target.value)
              setAttempted(false)
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
            placeholder="Enter password"
            className={`mb-2 w-full rounded-[10px] border bg-input px-3 py-2 text-sm text-t1 outline-none transition-colors placeholder:text-t4 ${
              showError ? 'border-[color-mix(in_srgb,var(--danger)_55%,transparent)]' : 'border-line-hover focus:border-line-strong'
            }`}
          />
          {showError && <p className="mb-3 text-xs text-[var(--danger)]">Incorrect password</p>}
          <button
            onClick={handleUnlock}
            disabled={isFetching || !passwordInput}
            className="w-full rounded-[10px] bg-t1 py-2 text-sm font-medium text-app transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {isFetching ? 'Checking…' : 'Unlock'}
          </button>
        </motion.div>
      </div>
    )
  }

  if (!data.stash || !data.share) {
    return <ErrorState title="Link not found" message="This share link doesn’t exist or has been revoked." />
  }

  const stash = data.stash
  const share = data.share
  const tabs = data.tabs
  const todos = data.todos
  // The DB stores color as free text; values originate from STASH_COLORS.
  const accentColor = stash.color as StashColor
  const accent = getAccent(accentColor, theme)
  const expiry = expiryLabel(share.expiresAt)
  const canCopy = share.permission !== 'view'

  async function handleCopy() {
    setCopyState('copying')
    await importStash({
      name: stash.name,
      description: stash.description ?? undefined,
      color: accentColor,
      icon: stash.icon,
      tabs: tabs.map((t) => ({ url: t.url, title: t.title, isGolden: t.isGolden })),
      todos: todos.map((t) => t.text),
    })
    setCopyState('success')
    setTimeout(() => void navigate('/dashboard'), 1600)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-app" style={accentVars(accent)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 0%, var(--acc-glow) 0%, transparent 65%)' }}
      />
      <header className="relative z-[1] border-b border-line">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <span className="font-serif text-xl italic tracking-[-0.02em] text-t1">Stash</span>
          <Link to="/dashboard" className="text-sm text-t3 transition-colors hover:text-t1">
            My dashboard →
          </Link>
        </div>
      </header>

      <main className="relative z-[1] mx-auto max-w-3xl px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex flex-col gap-8"
        >
          {/* Hero */}
          <div className="flex items-start gap-4">
            <span className="text-4xl leading-none">{stash.icon}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: accent.base, boxShadow: `0 0 10px ${accent.glow}` }}
                />
                <h1 className="font-serif text-[34px] font-light italic leading-tight tracking-[-0.02em] text-t1">
                  {stash.name}
                </h1>
              </div>
              {stash.description && <p className="mt-1 text-sm text-t3">{stash.description}</p>}
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <Badge>{share.type === 'live' ? 'Live view' : 'Snapshot'}</Badge>
                <Badge>
                  {share.permission === 'view' ? 'View only' : share.permission === 'copy' ? 'Can copy' : 'Can edit'}
                </Badge>
                {expiry && <span className="text-xs text-t4">{expiry}</span>}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <section>
            <SectionLabel>
              {data.tabs.length} tab{data.tabs.length !== 1 ? 's' : ''}
            </SectionLabel>
            {data.tabs.length === 0 ? (
              <EmptyRow>No tabs in this stash.</EmptyRow>
            ) : (
              <ul className="overflow-hidden rounded-[14px] border border-line bg-surface">
                {data.tabs.map((tab, i) => (
                  <li key={tab.id} className={i > 0 ? 'border-t border-line' : ''}>
                    <a
                      href={tab.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-elevated"
                    >
                      <img
                        src={tab.favicon || faviconFor(tab.url)}
                        alt=""
                        className="h-4 w-4 shrink-0 rounded-sm"
                        onError={(e) => {
                          e.currentTarget.style.visibility = 'hidden'
                        }}
                      />
                      {tab.isGolden && (
                        <span className="shrink-0 text-xs" style={{ color: GOLDEN }}>
                          ★
                        </span>
                      )}
                      <span className="min-w-0 flex-1 truncate text-sm text-t2">{tab.title}</span>
                      <span className="hidden shrink-0 truncate text-xs text-t4 sm:block sm:max-w-[200px]">
                        {hostOf(tab.url)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Todos */}
          {data.todos.length > 0 && (
            <section>
              <SectionLabel>
                {data.todos.filter((t) => t.isDone).length}/{data.todos.length} done
              </SectionLabel>
              <ul className="flex flex-col gap-1.5 rounded-[14px] border border-line bg-surface p-3">
                {data.todos.map((todo) => (
                  <li key={todo.id} className="flex items-center gap-2.5 text-sm">
                    <span className={todo.isDone ? 'text-[var(--success)]' : 'text-t4'}>
                      {todo.isDone ? '✓' : '○'}
                    </span>
                    <span className={todo.isDone ? 'text-t4 line-through' : 'text-t2'}>{todo.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Copy CTA */}
          {canCopy && (
            <div className="rounded-[18px] border border-line-hover bg-modal p-6 text-center">
              <AnimatePresence mode="wait">
                {copyState === 'success' ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <span className="text-3xl">🎉</span>
                    <p className="font-medium text-t1">Stash copied!</p>
                    <p className="text-sm text-t3">Taking you to your dashboard…</p>
                  </motion.div>
                ) : (
                  <motion.div key="cta" className="flex flex-col items-center gap-3">
                    <p className="font-medium text-t1">Save this stash to your account</p>
                    <p className="text-sm text-t3">
                      Its tabs and todos will be copied into a new stash on your dashboard.
                    </p>
                    <button
                      onClick={() => void handleCopy()}
                      disabled={copyState === 'copying'}
                      className="mt-1 rounded-[11px] border border-[color-mix(in_srgb,var(--acc)_55%,transparent)] bg-[var(--acc-bg)] px-6 py-2.5 text-sm font-semibold text-[var(--acc)] shadow-[0_0_22px_var(--acc-glow)] transition-all disabled:opacity-50"
                    >
                      {copyState === 'copying' ? 'Copying…' : 'Copy to my account →'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  )
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-line bg-elevated px-2 py-0.5 text-xs text-t3">{children}</span>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.1em] text-t3">{children}</p>
  )
}

function EmptyRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[14px] border border-line bg-surface px-4 py-6 text-center text-sm text-t4">
      {children}
    </div>
  )
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-app">
      <p className="text-sm text-t3">{children}</p>
    </div>
  )
}

function ErrorState({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 text-center">
      <p className="text-4xl">🔍</p>
      <h1 className="mt-4 font-serif text-2xl font-light italic text-t1">{title}</h1>
      <p className="mt-2 max-w-sm text-sm text-t3">{message}</p>
      <Link to="/dashboard" className="mt-6 text-sm text-t2 underline transition-colors hover:text-t1">
        Go to dashboard
      </Link>
    </div>
  )
}
