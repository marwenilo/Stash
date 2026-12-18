import type { Stash } from '@stash/shared'
import { useAccent } from '../../context/ThemeContext'
import { accentVars } from '../../lib/accent'

export interface HeadlineProps {
  stash: Stash
  onShare: () => void
  onPark: () => void
  onAddDeadline: () => void
}

/** Stash title strip: emoji + name + description, with Park / Share / +Deadline. */
export function Headline({ stash, onShare, onPark, onAddDeadline }: HeadlineProps) {
  const accent = useAccent(stash.color)

  return (
    <div
      className="relative z-[1] shrink-0 px-6 pb-2.5 pt-5"
      style={accentVars(accent)}
    >
      <div className="mb-0.5 flex items-center gap-2.5">
        <span
          className="text-lg leading-none drop-shadow-[0_0_10px_var(--acc-glow)]"
          aria-hidden
        >
          {stash.icon}
        </span>
        <h1 className="text-[21px] font-semibold leading-none tracking-[-0.025em] text-t1">
          {stash.name}
        </h1>
        {stash.description && (
          <p className="ml-1 text-xs text-t3">{stash.description}</p>
        )}

        <div className="ml-auto flex items-center gap-2">
          {!stash.deadline && (
            <button
              onClick={onAddDeadline}
              title="Set a target date for this stash"
              className="shrink-0 whitespace-nowrap rounded-[7px] border border-dashed border-line px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-t3 transition-colors hover:border-line-hover hover:text-t1"
            >
              ⏱ + Deadline
            </button>
          )}
          <button
            onClick={onPark}
            title="Park this session with a note for future you"
            className="shrink-0 whitespace-nowrap rounded-[7px] border border-line px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-t3 transition-colors hover:border-line-hover hover:text-t1"
          >
            📌 Park
          </button>
          <button
            onClick={onShare}
            className="shrink-0 whitespace-nowrap rounded-[7px] border border-[color-mix(in_srgb,var(--acc)_40%,transparent)] bg-[var(--acc-bg)] px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-[var(--acc)] transition-colors"
          >
            Share →
          </button>
        </div>
      </div>
    </div>
  )
}
