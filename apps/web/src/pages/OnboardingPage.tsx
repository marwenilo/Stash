import { useState } from 'react'
import type { CSSProperties } from 'react'
import { useNavigate } from 'react-router'
import type { StashColor } from '@stash/shared'
import { STASH_COLORS } from '@stash/shared'
import { useAuthContext } from '../context/AuthContext'
import { useStashContext } from '../context/StashContext'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import { useCreateStash } from '../queries/useStashes'
import { accentVars, getAccent } from '../lib/accent'

const ICONS = ['💻', '📋', '🐛', '🚀', '📚', '🎨', '🔬', '💡', '📊', '🛠️']

const STEPS: { label: string; sub: string }[] = [
  { label: 'Name your workspace', sub: 'What are you working on right now?' },
  { label: 'Pick a color', sub: 'Each stash gets a luminous identity' },
  { label: 'Choose an icon', sub: 'A quick visual anchor for this context' },
]

export default function OnboardingPage() {
  const { user } = useAuthContext()
  const { setActiveStashId } = useStashContext()
  const { theme } = useTheme()
  const toast = useToast()
  const createStash = useCreateStash()
  const navigate = useNavigate()

  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [color, setColor] = useState<StashColor>('blue')
  const [icon, setIcon] = useState('💻')

  const accent = getAccent(color, theme)

  function next() {
    if (step === 0 && !name.trim()) return
    setStep((s) => Math.min(s + 1, 2))
  }

  function handleCreate() {
    if (!user) return
    createStash.mutate(
      { name: name.trim() || 'My first stash', color, icon, userId: user.id },
      {
        onSuccess: (stash) => {
          setActiveStashId(stash.id)
          toast.success(`"${stash.name}" created ✦`)
          void navigate('/dashboard')
        },
      },
    )
  }

  return (
    <div
      style={accentVars(accent)}
      className="relative flex h-screen flex-col items-center justify-center overflow-hidden bg-app p-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-[background] duration-[600ms] ease-out"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 0%, var(--acc-glow) 0%, transparent 70%)' }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-10 right-5 select-none font-serif text-[20vw] font-light italic leading-none tracking-[-0.03em] text-t1 opacity-[0.025]"
      >
        Stash
      </div>

      <div className="relative z-[1] w-full max-w-[460px] animate-[fadeUp_400ms_ease-out]">
        <div className="mb-11 flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className="h-[3px] max-w-[48px] flex-1 rounded-full transition-colors duration-300"
              style={{ background: i <= step ? 'var(--acc)' : 'var(--bg-elevated)' }}
            />
          ))}
        </div>

        <h2 className="mb-1.5 text-center font-serif text-[32px] font-light italic tracking-[-0.03em] text-t1">{STEPS[step]?.label}</h2>
        <p className="mb-9 text-center text-[13px] text-t3">{STEPS[step]?.sub}</p>

        {step === 0 && (
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) setStep(1) }}
            placeholder="e.g. Frontend Redesign, Q1 Planning…"
            className="w-full rounded-[12px] border border-line-hover bg-input px-[18px] py-[13px] text-center text-base tracking-[-0.01em] text-t1 outline-none transition-colors placeholder:text-t4 focus:border-line-strong"
          />
        )}

        {step === 1 && (
          <div className="flex justify-center gap-3.5">
            {STASH_COLORS.map((c) => {
              const ac = getAccent(c, theme)
              const selected = c === color
              const swatch: CSSProperties = {
                background: ac.base,
                opacity: selected ? 1 : 0.28,
                boxShadow: selected ? `0 0 0 3px var(--bg-app), 0 0 0 5px ${ac.base}, 0 0 20px ${ac.glow}` : 'none',
              }
              return (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  title={ac.name}
                  style={swatch}
                  className="h-[38px] w-[38px] shrink-0 rounded-full transition-all duration-200"
                />
              )
            })}
          </div>
        )}

        {step === 2 && (
          <div className="mx-auto flex max-w-[320px] flex-wrap justify-center gap-2">
            {ICONS.map((em) => {
              const selected = em === icon
              return (
                <button
                  key={em}
                  onClick={() => setIcon(em)}
                  className={`rounded-[10px] border px-3 py-2 text-[22px] transition-all duration-150 ${
                    selected
                      ? 'border-[color-mix(in_srgb,var(--acc)_60%,transparent)] bg-[var(--acc-bg)] shadow-[0_0_14px_var(--acc-glow)]'
                      : 'border-line bg-elevated hover:border-line-hover'
                  }`}
                >
                  {em}
                </button>
              )
            })}
          </div>
        )}

        <div className="mt-9 flex justify-center gap-2">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="rounded-[10px] border border-line px-5 py-2.5 text-[13px] font-medium text-t2 transition-colors hover:border-line-hover"
            >
              Back
            </button>
          )}
          {step < 2 ? (
            <button
              onClick={next}
              disabled={step === 0 && !name.trim()}
              className="rounded-[10px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] px-[26px] py-2.5 text-[13px] font-semibold text-[var(--acc)] transition-all disabled:opacity-40"
            >
              Continue →
            </button>
          ) : (
            <button
              onClick={handleCreate}
              disabled={createStash.isPending}
              className="rounded-[10px] border border-[color-mix(in_srgb,var(--acc)_60%,transparent)] bg-[var(--acc-bg)] px-[26px] py-2.5 text-[13px] font-semibold text-[var(--acc)] shadow-[0_0_22px_var(--acc-glow)] transition-all disabled:opacity-50"
            >
              {createStash.isPending ? 'Creating…' : 'Create stash →'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
