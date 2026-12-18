import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useStashes, useRestoreStash, useDeleteStash } from '../queries/useStashes'
import { useToast } from '../context/ToastContext'
import { useTheme } from '../context/ThemeContext'
import { accentVars, getAccent } from '../lib/accent'

function daysSince(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
}

export default function ArchivePage() {
  const { data: stashes = [] } = useStashes()
  const { theme } = useTheme()
  const restoreStashMut = useRestoreStash()
  const deleteStashMut = useDeleteStash()
  const toast = useToast()
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const archived = stashes.filter((s) => s.isArchived)

  function handleRestore(id: string) {
    const name = stashes.find((s) => s.id === id)?.name ?? 'Stash'
    restoreStashMut.mutate(id, { onSuccess: () => toast.success(`"${name}" restored`) })
  }

  function handleDelete(id: string) {
    deleteStashMut.mutate(id, { onSuccess: () => toast.info('Stash deleted') })
    setConfirmDeleteId(null)
  }

  return (
    <div className="flex h-screen flex-col bg-app">
      <header className="flex h-12 shrink-0 items-center gap-2.5 border-b border-line bg-nav px-5">
        <Link
          to="/dashboard"
          className="flex items-center gap-1.5 text-[13px] font-medium text-t3 transition-colors hover:text-t1"
        >
          <span className="text-base leading-none">←</span> Back
        </Link>
        <span className="flex-1 text-center text-[13px] font-semibold text-t1">Archive</span>
        <span className="text-xs text-t3">{archived.length} stash{archived.length !== 1 ? 'es' : ''}</span>
      </header>

      <main className="flex-1 overflow-auto p-8">
        <div className="mx-auto w-full max-w-[700px]">
          {archived.length === 0 ? (
            <div className="flex h-[60vh] flex-col items-center justify-center gap-3 opacity-40">
              <span className="text-[40px]">📦</span>
              <p className="text-sm text-t2">Nothing archived yet</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              <AnimatePresence initial={false}>
                {archived.map((stash) => {
                  const a = getAccent(stash.color, theme)
                  const confirming = confirmDeleteId === stash.id
                  return (
                    <motion.li
                      key={stash.id}
                      layout
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      style={accentVars(a)}
                      className="flex items-center gap-3.5 rounded-[14px] border border-line bg-surface px-5 py-4 transition-colors hover:border-line-hover"
                    >
                      <span className="text-2xl leading-none drop-shadow-[0_0_8px_var(--acc-glow)]" aria-hidden>{stash.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-0.5 flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-t1">{stash.name}</span>
                          <span className="shrink-0 rounded-full border border-[color-mix(in_srgb,var(--acc)_30%,transparent)] bg-[var(--acc-bg)] px-[7px] py-0.5 text-[10px] font-semibold text-[var(--acc)]">
                            {a.name}
                          </span>
                        </div>
                        {stash.description && <p className="mb-1 truncate text-xs text-t3">{stash.description}</p>}
                        <span className="text-[11px] text-t4">Last opened {daysSince(stash.lastOpenedAt)}d ago</span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {confirming ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-t4">Delete forever?</span>
                            <button
                              onClick={() => handleDelete(stash.id)}
                              className="rounded-lg border border-[color-mix(in_srgb,var(--danger)_45%,transparent)] bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] px-2.5 py-1 text-[11px] font-semibold text-danger"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-line px-2.5 py-1 text-[11px] text-t3 transition-colors hover:text-t1"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => handleRestore(stash.id)}
                              className="rounded-[9px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] px-4 py-[7px] text-xs font-semibold text-[var(--acc)] transition-all"
                            >
                              Restore →
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(stash.id)}
                              className="rounded-[9px] px-2.5 py-[7px] text-xs text-t4 transition-colors hover:text-danger"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </main>
    </div>
  )
}
