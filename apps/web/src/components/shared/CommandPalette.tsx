import { useState, useEffect, useRef, useMemo } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'motion/react'
import type { StashColor } from '@stash/shared'
import { STASH_COLORS } from '@stash/shared'
import { useStashContext } from '../../context/StashContext'
import { useAuthContext } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useTheme } from '../../context/ThemeContext'
import { getAccent } from '../../lib/accent'
import { useStashes, useCreateStash } from '../../queries/useStashes'
import { useTodos, useAddTodo } from '../../queries/useTodos'

interface Result {
  id: string
  label: string
  sublabel?: string
  icon: string
  badge: string
  /** Accent color for the icon + badge; omit for neutral (nav) rows. */
  color?: StashColor
  action: () => void
}

export interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { activeStashId, setActiveStashId } = useStashContext()
  const { user } = useAuthContext()
  const { theme } = useTheme()
  const toast = useToast()
  const { data: stashes = [] } = useStashes()
  const { data: activeTodos = [] } = useTodos(activeStashId)
  const createStash = useCreateStash()
  const addTodo = useAddTodo()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const activeStash = stashes.find((s) => s.id === activeStashId) ?? null

  useEffect(() => {
    if (open) {
      setQuery('')
      setCursor(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [open])

  function handleCreateStash(name: string) {
    if (!user) return
    createStash.mutate(
      { name, color: STASH_COLORS[stashes.length % STASH_COLORS.length] ?? STASH_COLORS[0], icon: '💡', userId: user.id },
      {
        onSuccess: (stash) => {
          setActiveStashId(stash.id)
          toast.success(`"${stash.name}" created ✦`)
          void navigate('/dashboard')
          onClose()
        },
      },
    )
  }

  function handleAddTodo(text: string) {
    if (!user || !activeStashId) return
    const maxOrder = activeTodos.reduce((m, t) => Math.max(m, t.order), -1)
    addTodo.mutate(
      { stashId: activeStashId, userId: user.id, text, order: maxOrder + 1 },
      {
        onSuccess: () => {
          toast.success(`Todo added to ${activeStash?.name ?? 'stash'}`)
          onClose()
        },
      },
    )
  }

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase()
    const active = stashes.filter((s) => !s.isArchived)

    if (!q) {
      const recent = active.slice(0, 5).map((s): Result => ({
        id: `stash-${s.id}`,
        label: s.name,
        sublabel: s.description,
        icon: s.icon,
        badge: 'Switch',
        color: s.color,
        action: () => { setActiveStashId(s.id); void navigate('/dashboard'); onClose() },
      }))
      const nav: Result[] = [
        { id: 'nav-archive', label: 'Archive', sublabel: 'View archived stashes', icon: '📦', badge: 'Open', action: () => { void navigate('/archive'); onClose() } },
        { id: 'nav-settings', label: 'Settings', sublabel: 'Account and preferences', icon: '⚙️', badge: 'Open', action: () => { void navigate('/settings'); onClose() } },
      ]
      return [...recent, ...nav]
    }

    const matches = active
      .filter((s) => s.name.toLowerCase().includes(q) || (s.description ?? '').toLowerCase().includes(q))
      .map((s): Result => ({
        id: `stash-${s.id}`,
        label: s.name,
        sublabel: s.description,
        icon: s.icon,
        badge: 'Stash',
        color: s.color,
        action: () => { setActiveStashId(s.id); void navigate('/dashboard'); onClose() },
      }))

    if (matches.length) return matches.slice(0, 8)

    // No matches → offer to create
    const actions: Result[] = [
      {
        id: 'act-create',
        label: `Create stash "${query.trim()}"`,
        sublabel: 'New workspace with this name',
        icon: '✦',
        badge: 'New stash',
        color: 'purple',
        action: () => handleCreateStash(query.trim()),
      },
    ]
    if (activeStash) {
      actions.push({
        id: 'act-todo',
        label: `Add "${query.trim()}" as a todo`,
        sublabel: `in ${activeStash.name}`,
        icon: '✅',
        badge: 'New todo',
        color: 'green',
        action: () => handleAddTodo(query.trim()),
      })
    }
    return actions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, stashes, activeStash, setActiveStashId, navigate, onClose])

  useEffect(() => { setCursor(0) }, [query])
  useEffect(() => {
    const item = listRef.current?.children[cursor] as HTMLElement | undefined
    item?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setCursor((c) => Math.min(c + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setCursor((c) => Math.max(c - 1, 0))
    } else if (e.key === 'Enter') {
      results[cursor]?.action()
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  const showHints = !query.trim()

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[var(--bg-overlay)] pt-[100px] backdrop-blur-[8px]"
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] overflow-hidden rounded-[16px] border border-line-hover bg-modal shadow-[var(--shadow-modal)]"
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <svg className="shrink-0 text-t3" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <circle cx="7" cy="7" r="5" />
                <line x1="11" y1="11" x2="14.5" y2="14.5" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search stashes, tabs, todos…"
                className="flex-1 bg-transparent text-sm text-t1 outline-none placeholder:text-t4"
              />
              <kbd className="rounded-[5px] border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-t3">ESC</kbd>
            </div>

            <div ref={listRef} className="max-h-[360px] overflow-y-auto">
              {results.map((r, i) => {
                const ac = r.color ? getAccent(r.color, theme) : null
                const selected = cursor === i
                const badgeStyle: CSSProperties | undefined = ac
                  ? { color: ac.base, background: ac.bg, borderColor: `color-mix(in srgb, ${ac.base} 30%, transparent)` }
                  : undefined
                return (
                  <button
                    key={r.id}
                    onMouseEnter={() => setCursor(i)}
                    onClick={r.action}
                    className={`flex w-full items-center gap-2.5 border-b border-line px-4 py-2.5 text-left transition-colors duration-75 ${selected ? 'bg-elevated' : 'bg-modal'}`}
                  >
                    <span className="shrink-0 text-[13px]" style={ac && r.icon.length <= 2 ? { color: ac.base } : undefined}>{r.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-[13px] ${selected ? 'text-t1' : 'text-t2'}`}>{r.label}</p>
                      {r.sublabel && <p className="truncate text-[11px] text-t4">{r.sublabel}</p>}
                    </div>
                    <span
                      className="shrink-0 rounded-[5px] border px-[7px] py-0.5 text-[10px] font-semibold"
                      style={badgeStyle ?? { color: 'var(--text-3)', background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
                    >
                      {r.badge}
                    </span>
                  </button>
                )
              })}
            </div>

            {showHints && (
              <div className="flex gap-3 border-t border-line px-4 py-3">
                {([['⌘K', 'Search'], ['↑↓', 'Navigate'], ['↵', 'Open'], ['ESC', 'Close']] as const).map(([k, l]) => (
                  <div key={k} className="flex items-center gap-1.5">
                    <kbd className="rounded-[5px] border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-t3">{k}</kbd>
                    <span className="text-[10px] text-t4">{l}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
