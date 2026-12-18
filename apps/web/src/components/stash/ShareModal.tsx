import { useState } from 'react'
import { motion } from 'motion/react'
import type { SharedStash, Stash } from '@stash/shared'
import { useToast } from '../../context/ToastContext'
import { useAccent } from '../../context/ThemeContext'
import { accentVars } from '../../lib/accent'

type ShareType = SharedStash['type']
type SharePermission = SharedStash['permission']
type ExpiryDays = 7 | 30 | 'never'

interface CreateShareOptions {
  type: ShareType
  permission: SharePermission
  expiresAt?: string
  password?: string
}

export interface ShareModalProps {
  stash: Stash
  share: SharedStash | undefined
  onCreateShare: (options: CreateShareOptions) => void
  onRevoke: () => void
  onClose: () => void
}

const BASE_URL = 'https://stash.app/shared'

const LABEL = 'mb-2 block text-[10px] font-bold uppercase tracking-[0.1em] text-t3'
const SEG_ON = 'border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] text-[var(--acc)]'
const SEG_OFF = 'border-line bg-elevated text-t3 hover:border-line-hover'

function expiryLabel(expiresAt: string | undefined): string {
  if (!expiresAt) return 'Never expires'
  const diff = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000)
  if (diff <= 0) return 'Expired'
  return `Expires in ${diff} day${diff !== 1 ? 's' : ''}`
}

function permLabel(p: SharePermission): string {
  return p === 'view' ? 'View only' : p === 'copy' ? 'Can copy' : 'Can edit'
}

export function ShareModal({ stash, share, onCreateShare, onRevoke, onClose }: ShareModalProps) {
  const accent = useAccent(stash.color)
  const toast = useToast()
  const [type, setType] = useState<ShareType>('snapshot')
  const [permission, setPermission] = useState<SharePermission>('view')
  const [expiry, setExpiry] = useState<ExpiryDays>(30)
  const [password, setPassword] = useState('')
  const [usePassword, setUsePassword] = useState(false)
  const [copied, setCopied] = useState(false)

  function handleCreate() {
    const expiresAt = expiry !== 'never' ? new Date(Date.now() + expiry * 86_400_000).toISOString() : undefined
    onCreateShare({
      type,
      permission,
      expiresAt,
      password: usePassword && password.trim() ? password.trim() : undefined,
    })
  }

  function handleCopy() {
    if (!share) return
    void navigator.clipboard.writeText(`${BASE_URL}/${share.token}`).then(() => {
      setCopied(true)
      toast.success('Link copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[65] flex animate-[fadeIn_150ms_ease-out] items-center justify-center bg-[var(--bg-overlay)] p-5 backdrop-blur-[8px]"
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        style={accentVars(accent)}
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className="relative w-full max-w-[420px] rounded-[20px] border border-line-hover bg-modal p-7 shadow-[var(--shadow-modal)]"
      >
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-px rounded-t-[20px]"
          style={{ background: 'linear-gradient(90deg,transparent,color-mix(in srgb,var(--acc) 60%,transparent),transparent)' }}
        />

        <div className="mb-5 flex items-center gap-2.5">
          <span className="text-lg drop-shadow-[0_0_8px_var(--acc-glow)]" aria-hidden>{stash.icon}</span>
          <div className="flex-1">
            <h2 className="text-base font-semibold tracking-[-0.02em] text-t1">Share stash</h2>
            <p className="mt-0.5 text-xs text-t3">{stash.name}</p>
          </div>
          <button onClick={onClose} className="p-1 text-base leading-none text-t3 transition-colors hover:text-t1">✕</button>
        </div>

        {share ? (
          <div className="flex flex-col gap-4">
            <div>
              <label className={LABEL}>Shareable link</label>
              <div className="flex gap-1.5">
                <div className="flex-1 truncate rounded-[9px] border border-line bg-input px-[11px] py-2 font-mono text-[11px] text-t2">
                  {BASE_URL}/{share.token}
                </div>
                <button
                  onClick={handleCopy}
                  className={`shrink-0 rounded-[9px] border px-3.5 py-2 text-xs font-semibold transition-colors ${copied ? SEG_ON : SEG_OFF}`}
                >
                  {copied ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full border border-line bg-elevated px-2.5 py-0.5 text-[11px] capitalize text-t2">{share.type}</span>
              <span className="rounded-full border border-line bg-elevated px-2.5 py-0.5 text-[11px] text-t2">{permLabel(share.permission)}</span>
              {share.password && (
                <span className="rounded-full border border-[color-mix(in_srgb,var(--golden)_40%,transparent)] bg-[color-mix(in_srgb,var(--golden)_12%,transparent)] px-2.5 py-0.5 text-[11px] text-golden">
                  Password protected
                </span>
              )}
              <span className="rounded-full border border-line bg-elevated px-2.5 py-0.5 text-[11px] text-t2">{expiryLabel(share.expiresAt)}</span>
            </div>

            <button
              onClick={onRevoke}
              className="w-full rounded-[10px] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] py-2.5 text-[13px] font-medium text-danger transition-colors hover:bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]"
            >
              Revoke link
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div>
              <label className={LABEL}>Snapshot or live?</label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['snapshot', 'live'] as ShareType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    className={`rounded-[10px] border px-3 py-2 text-left transition-colors ${type === t ? SEG_ON : SEG_OFF}`}
                  >
                    <p className="text-[13px] font-semibold capitalize">{t}</p>
                    <p className="mt-0.5 text-[11px] opacity-80">{t === 'snapshot' ? 'Copy of stash right now' : 'Always shows latest'}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={LABEL}>Permission</label>
              <div className="flex gap-1.5">
                {(['view', 'copy', 'edit'] as SharePermission[]).map((value) => (
                  <button
                    key={value}
                    onClick={() => setPermission(value)}
                    className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${permission === value ? SEG_ON : SEG_OFF}`}
                  >
                    {permLabel(value)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={LABEL}>Expiry</label>
              <div className="flex gap-1.5">
                {([7, 30, 'never'] as ExpiryDays[]).map((value) => (
                  <button
                    key={String(value)}
                    onClick={() => setExpiry(value)}
                    className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${expiry === value ? SEG_ON : SEG_OFF}`}
                  >
                    {value === 'never' ? 'Never' : `${value} days`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-t3">
                <input
                  type="checkbox"
                  checked={usePassword}
                  onChange={(e) => setUsePassword(e.target.checked)}
                  className="accent-[var(--acc)]"
                />
                Password protect
              </label>
              {usePassword && (
                <input
                  autoFocus
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-2 w-full rounded-[9px] border border-line bg-input px-3 py-2 text-[13px] text-t1 outline-none transition-colors placeholder:text-t4 focus:border-line-strong"
                />
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={onClose}
                className="rounded-[9px] border border-line px-4 py-2 text-[13px] font-medium text-t2 transition-colors hover:bg-elevated"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                className="rounded-[9px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] px-5 py-2 text-[13px] font-semibold text-[var(--acc)] transition-colors"
              >
                Generate link →
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
