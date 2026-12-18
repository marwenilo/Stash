import { useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { StashColor } from '@stash/shared'
import { STASH_COLORS } from '@stash/shared'
import { useAuthContext } from '../../context/AuthContext'
import { useStashContext } from '../../context/StashContext'
import { useTheme } from '../../context/ThemeContext'
import { useCreateStash } from '../../queries/useStashes'
import { useToast } from '../../context/ToastContext'
import { accentVars, getAccent } from '../../lib/accent'

const DEFAULT_ICONS = ['💻', '📋', '🐛', '🚀', '📚', '🎨', '🔬', '💡', '📊', '🛠️']

const LABEL = 'mb-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-t3'
const FIELD =
  'w-full rounded-[9px] border border-line bg-input px-3 py-2 text-[13px] text-t1 outline-none transition-colors placeholder:text-t4 focus:border-line-strong'

export interface NewStashModalProps {
  isOpen: boolean
  onClose: () => void
}

export function NewStashModal({ isOpen, onClose }: NewStashModalProps) {
  const { user } = useAuthContext()
  const { setActiveStashId } = useStashContext()
  const { theme } = useTheme()
  const createStash = useCreateStash()
  const toast = useToast()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState<StashColor>('blue')
  const [icon, setIcon] = useState('💻')
  const [customIcon, setCustomIcon] = useState('')

  function handleClose() {
    setName('')
    setDescription('')
    setColor('blue')
    setIcon('💻')
    setCustomIcon('')
    onClose()
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !user) return
    createStash.mutate(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        color,
        icon: customIcon.trim() || icon,
        userId: user.id,
      },
      {
        onSuccess: (stash) => {
          setActiveStashId(stash.id)
          toast.success(`"${stash.name}" created`)
          handleClose()
        },
      },
    )
  }

  const canSubmit = Boolean(name.trim()) && !createStash.isPending

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={handleClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[var(--bg-overlay)] p-5 backdrop-blur-[8px]"
        >
          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            style={accentVars(getAccent(color, theme))}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative w-full max-w-[420px] rounded-[20px] border border-line-hover bg-modal p-7 shadow-[var(--shadow-modal)]"
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px rounded-t-[20px] transition-[background] duration-300"
              style={{ background: 'linear-gradient(90deg,transparent,color-mix(in srgb,var(--acc) 60%,transparent),transparent)' }}
            />

            <h2 className="mb-5 font-serif text-[26px] font-light italic tracking-[-0.02em] text-t1">New stash</h2>

            <label className={LABEL}>Name</label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Frontend Redesign"
              className={`mb-4 ${FIELD}`}
            />

            <label className={LABEL}>
              Description <span className="font-normal normal-case tracking-normal text-t4">— optional</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short context"
              className={`mb-4 ${FIELD}`}
            />

            <label className={LABEL}>Color</label>
            <div className="mb-4 flex gap-2">
              {STASH_COLORS.map((c) => {
                const ac = getAccent(c, theme)
                const selected = c === color
                const swatch: CSSProperties = {
                  background: ac.base,
                  opacity: selected ? 1 : 0.3,
                  boxShadow: selected ? `0 0 0 2px var(--bg-modal), 0 0 0 3.5px ${ac.base}, 0 0 14px ${ac.glow}` : 'none',
                }
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    title={c}
                    style={swatch}
                    className="h-[26px] w-[26px] shrink-0 rounded-full transition-all duration-150"
                  />
                )
              })}
            </div>

            <label className={LABEL}>Icon</label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {DEFAULT_ICONS.map((emoji) => {
                const selected = icon === emoji && !customIcon
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => { setIcon(emoji); setCustomIcon('') }}
                    className={`rounded-[9px] border px-2 py-[5px] text-base transition-colors ${
                      selected
                        ? 'border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)]'
                        : 'border-line bg-elevated hover:border-line-hover'
                    }`}
                  >
                    {emoji}
                  </button>
                )
              })}
            </div>
            <input
              type="text"
              value={customIcon}
              onChange={(e) => setCustomIcon(e.target.value)}
              placeholder="Or type any emoji…"
              maxLength={4}
              className={`mb-6 ${FIELD}`}
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-[9px] border border-line px-4 py-2 text-[13px] font-medium text-t2 transition-colors hover:bg-elevated"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="rounded-[9px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] px-5 py-2 text-[13px] font-semibold text-[var(--acc)] transition-all disabled:border-line disabled:bg-elevated disabled:text-t3 disabled:opacity-45"
              >
                {createStash.isPending ? 'Creating…' : 'Create stash →'}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
