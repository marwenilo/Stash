import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Stash, StashColor } from '@stash/shared'
import { STASH_COLORS } from '@stash/shared'
import { useUpdateStash, useArchiveStash, useDeleteStash } from '../../queries/useStashes'
import { useTabs } from '../../queries/useTabs'
import { useTodos } from '../../queries/useTodos'
import { useScratchpad } from '../../queries/useScratchpad'
import { usePeople } from '../../queries/usePeople'
import { useTheme } from '../../context/ThemeContext'
import { useToast } from '../../context/ToastContext'
import { accentVars, getAccent } from '../../lib/accent'
import { stashToMarkdown } from '../../lib/exportMarkdown'

const DEFAULT_ICONS = ['💻', '📋', '🐛', '🚀', '📚', '🎨', '🔬', '💡', '📊', '🛠️']

const LABEL = 'mb-2.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-t3'
const FIELD =
  'w-full rounded-[9px] border border-line bg-input px-[11px] py-2 text-[13px] text-t1 outline-none transition-colors placeholder:text-t4 focus:border-line-strong'

export interface EditStashModalProps {
  stash: Stash | null
  onClose: () => void
}

export function EditStashModal({ stash, onClose }: EditStashModalProps) {
  const { theme } = useTheme()
  const toast = useToast()
  const updateStash = useUpdateStash()
  const archiveStash = useArchiveStash()
  const deleteStash = useDeleteStash()

  const stashId = stash?.id ?? null
  const { data: tabs = [] } = useTabs(stashId)
  const { data: todos = [] } = useTodos(stashId)
  const { data: scratchpad = null } = useScratchpad(stashId)
  const { data: people = [] } = usePeople(stashId)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState<StashColor>('blue')
  const [icon, setIcon] = useState('💻')
  const [confirmDel, setConfirmDel] = useState(false)
  const [exportCopied, setExportCopied] = useState(false)

  useEffect(() => {
    if (!stash) return
    setName(stash.name)
    setDescription(stash.description ?? '')
    setColor(stash.color)
    setIcon(stash.icon)
    setConfirmDel(false)
  }, [stash?.id])

  function handleSave() {
    if (!stash || !name.trim()) return
    updateStash.mutate(
      { id: stash.id, name: name.trim(), description: description.trim() || undefined, color, icon },
      {
        onSuccess: () => {
          toast.success('Stash updated')
          onClose()
        },
      },
    )
  }

  function handleArchive() {
    if (!stash) return
    const label = stash.name
    archiveStash.mutate(stash.id, { onSuccess: () => { toast.info(`"${label}" archived`); onClose() } })
  }

  function handleDelete() {
    if (!stash) return
    deleteStash.mutate(stash.id, { onSuccess: () => { toast.info('Stash deleted'); onClose() } })
  }

  function handleCopyMarkdown() {
    if (!stash) return
    void navigator.clipboard.writeText(stashToMarkdown(stash, { tabs, todos, scratchpad, people })).then(() => {
      setExportCopied(true)
      setTimeout(() => setExportCopied(false), 2000)
    })
  }

  function handleDownloadMarkdown() {
    if (!stash) return
    const blob = new Blob([stashToMarkdown(stash, { tabs, todos, scratchpad, people })], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${stash.name.toLowerCase().replace(/\s+/g, '-')}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const accent = getAccent(color, theme)

  return (
    <AnimatePresence>
      {stash && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex justify-end bg-[var(--bg-overlay)] backdrop-blur-[2px]"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            style={accentVars(accent)}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex h-full w-[320px] flex-col border-l border-line-hover bg-panel shadow-[-32px_0_64px_rgba(0,0,0,0.4)]"
          >
            <div className="flex shrink-0 items-center gap-2 border-b border-line px-5 py-3.5">
              <span className="flex-1 text-[13px] font-semibold text-t1">Stash settings</span>
              <button onClick={onClose} className="p-1 text-base leading-none text-t3 transition-colors hover:text-t1">✕</button>
            </div>

            <div className="flex flex-1 flex-col gap-[18px] overflow-auto p-5">
              <div>
                <label className={LABEL}>Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Frontend Redesign" className={FIELD} />
              </div>
              <div>
                <label className={LABEL}>Description</label>
                <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional context" className={FIELD} />
              </div>

              <div>
                <label className={LABEL}>Color — {accent.name}</label>
                <div className="flex gap-2">
                  {STASH_COLORS.map((c) => {
                    const ac = getAccent(c, theme)
                    const selected = c === color
                    const swatch: CSSProperties = {
                      background: ac.base,
                      opacity: selected ? 1 : 0.3,
                      boxShadow: selected ? `0 0 0 2px var(--bg-panel), 0 0 0 3.5px ${ac.base}, 0 0 12px ${ac.glow}` : 'none',
                    }
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        title={c}
                        style={swatch}
                        className="h-6 w-6 shrink-0 rounded-full transition-all duration-150"
                      />
                    )
                  })}
                </div>
              </div>

              <div>
                <label className={LABEL}>Icon</label>
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_ICONS.map((em) => {
                    const selected = em === icon
                    return (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setIcon(em)}
                        className={`rounded-lg border px-2 py-[5px] text-base transition-colors ${
                          selected
                            ? 'border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)]'
                            : 'border-line bg-elevated hover:border-line-hover'
                        }`}
                      >
                        {em}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-line" />

              <div>
                <label className={LABEL}>Export</label>
                <div className="flex gap-1.5">
                  <button
                    onClick={handleCopyMarkdown}
                    className={`flex-1 rounded-[9px] border py-2 text-xs font-semibold transition-colors ${
                      exportCopied
                        ? 'border-[color-mix(in_srgb,var(--acc-teal)_50%,transparent)] bg-[color-mix(in_srgb,var(--acc-teal)_12%,transparent)] text-[var(--acc-teal)]'
                        : 'border-line bg-elevated text-t2 hover:border-line-hover'
                    }`}
                  >
                    {exportCopied ? 'Copied ✓' : 'Copy Markdown'}
                  </button>
                  <button
                    onClick={handleDownloadMarkdown}
                    className="flex-1 rounded-[9px] border border-line bg-elevated py-2 text-xs font-semibold text-t2 transition-colors hover:border-line-hover"
                  >
                    Download .md
                  </button>
                </div>
              </div>

              <div className="border-t border-line" />

              <button
                onClick={handleArchive}
                className="w-full rounded-[9px] border border-[color-mix(in_srgb,var(--golden)_25%,transparent)] bg-[color-mix(in_srgb,var(--golden)_7%,transparent)] py-2.5 text-[13px] font-medium text-golden transition-colors hover:bg-[color-mix(in_srgb,var(--golden)_13%,transparent)]"
              >
                Archive stash
              </button>

              {!confirmDel ? (
                <button
                  onClick={() => setConfirmDel(true)}
                  className="w-full rounded-[9px] border border-[color-mix(in_srgb,var(--danger)_25%,transparent)] py-2.5 text-[13px] font-medium text-danger transition-colors hover:bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]"
                >
                  Delete stash
                </button>
              ) : (
                <div className="rounded-[10px] border border-[color-mix(in_srgb,var(--danger)_25%,transparent)] bg-[color-mix(in_srgb,var(--danger)_7%,transparent)] p-3">
                  <p className="mb-2.5 text-xs text-danger">Permanently deletes all data. Cannot be undone.</p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleDelete}
                      className="flex-1 rounded-lg border border-[color-mix(in_srgb,var(--danger)_45%,transparent)] bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] py-[7px] text-xs font-semibold text-danger"
                    >
                      Delete forever
                    </button>
                    <button
                      onClick={() => setConfirmDel(false)}
                      className="rounded-lg border border-line px-3 py-[7px] text-xs text-t3 transition-colors hover:text-t1"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-line p-5">
              <button
                onClick={handleSave}
                disabled={!name.trim() || updateStash.isPending}
                className="w-full rounded-[9px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] py-2.5 text-[13px] font-semibold text-[var(--acc)] transition-all disabled:opacity-50"
              >
                {updateStash.isPending ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
