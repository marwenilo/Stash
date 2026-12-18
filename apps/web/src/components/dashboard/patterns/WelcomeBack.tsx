import type { Stash, Tab, Todo } from '@stash/shared'
import { useAccent } from '../../../context/ThemeContext'
import { accentVars } from '../../../lib/accent'

export interface WelcomeBackProps {
  stash: Stash
  tabs: Tab[]
  todos: Todo[]
  onResume: () => void
  onDismiss: () => void
}

function daysSince(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
}

/**
 * 👋 Greets you when returning to a stash you parked or haven't opened in ≥1
 * day. Surfaces the park note (or what you left behind) and a one-click resume
 * that reopens the parked tabs — falling back to golden links. Tabs/todos come
 * from useStashWorkspace, not stash relations.
 */
export function WelcomeBack({ stash, tabs, todos, onResume, onDismiss }: WelcomeBackProps) {
  const accent = useAccent(stash.color)

  const lastOpen = stash.lastOpenedAt ? daysSince(stash.lastOpenedAt) : 0
  const undone = todos.filter((t) => !t.isDone).length
  const golden = tabs.filter((t) => t.isGolden).length
  const parked = (stash.parkedTabIds ?? []).filter((id) => tabs.some((t) => t.id === id)).length

  const parts: string[] = []
  if (tabs.length) parts.push(`${tabs.length} tab${tabs.length > 1 ? 's' : ''}`)
  if (undone) parts.push(`${undone} unfinished todo${undone > 1 ? 's' : ''}`)

  const canResume = golden > 0 || tabs.length > 0

  return (
    <div
      style={accentVars(accent)}
      className="relative z-[1] mx-6 mb-2.5 flex shrink-0 animate-[fadeUp_300ms_ease-out] items-center gap-3 rounded-[12px] border border-[color-mix(in_srgb,var(--acc)_35%,transparent)] bg-[var(--acc-bg)] px-4 py-3"
    >
      <span className="shrink-0 text-base drop-shadow-[0_0_8px_var(--acc-glow)]">👋</span>
      <div className="min-w-0 flex-1">
        <div className="mb-px text-[13px] font-semibold text-t1">
          Welcome back{lastOpen > 0 ? ` — it's been ${lastOpen} day${lastOpen > 1 ? 's' : ''}` : ''}
        </div>
        <div className="text-xs text-t2">
          {stash.parkedNote ? (
            <>
              <span className="font-semibold text-[var(--acc)]">📌 “{stash.parkedNote}”</span>
              {parts.length > 0 && ` · you left ${parts.join(' and ')}`}
            </>
          ) : parts.length > 0 ? (
            `You left ${parts.join(' and ')} here.`
          ) : (
            'Everything is where you left it.'
          )}
        </div>
      </div>
      {canResume && (
        <button
          onClick={onResume}
          title={parked > 0 ? 'Reopens exactly the tabs that were open when you parked' : 'Reopens golden links'}
          className="shrink-0 rounded-[9px] border border-[color-mix(in_srgb,var(--acc)_60%,transparent)] bg-[var(--acc-bg)] px-4 py-2 text-xs font-bold tracking-[0.02em] text-[var(--acc)] shadow-[0_0_14px_var(--acc-glow)] transition-all duration-150"
        >
          {parked > 0 ? `Reopen ${parked} tab${parked > 1 ? 's' : ''} →` : 'Resume session →'}
        </button>
      )}
      <button
        onClick={onDismiss}
        title="Dismiss"
        className="shrink-0 p-0.5 text-[13px] leading-none text-t3 transition-colors hover:text-t1"
      >
        ✕
      </button>
    </div>
  )
}
