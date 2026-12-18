import { useAccent } from '../../../context/ThemeContext'
import { accentVars } from '../../../lib/accent'

export interface ArchiveWarningProps {
  daysLeft: number
  onArchive: () => void
  onDismiss: () => void
}

/**
 * ⚠️ Amber strip warning that an inactive stash is approaching auto-archive.
 * Always rendered in the amber accent regardless of the active stash. The
 * "should show" decision and day count are owned by DashboardPage.
 */
export function ArchiveWarning({ daysLeft, onArchive, onDismiss }: ArchiveWarningProps) {
  const amber = useAccent('amber')

  return (
    <div
      style={accentVars(amber)}
      className="relative z-[1] mx-5 mb-2 flex shrink-0 animate-[fadeUp_200ms_ease-out] items-center gap-2.5 rounded-[10px] border border-[color-mix(in_srgb,var(--acc)_40%,transparent)] bg-[var(--acc-bg)] px-3.5 py-2"
    >
      <span className="text-[13px]">⚠️</span>
      <span className="flex-1 text-xs text-[var(--acc)]">
        Auto-archives in{' '}
        <strong className="font-semibold">{daysLeft} day{daysLeft !== 1 ? 's' : ''}</strong>{' '}
        — open a tab to keep it active.
      </span>
      <button
        onClick={onArchive}
        className="shrink-0 rounded-md px-2 py-[3px] text-[11px] font-medium text-t3 transition-colors hover:bg-elevated hover:text-t1"
      >
        Archive now
      </button>
      <button
        onClick={onDismiss}
        className="shrink-0 rounded-md px-2 py-[3px] text-[11px] font-medium text-t3 transition-colors hover:bg-elevated hover:text-t1"
      >
        Dismiss
      </button>
    </div>
  )
}
