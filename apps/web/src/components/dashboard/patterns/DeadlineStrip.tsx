import { useState } from 'react'

export interface DeadlineStripProps {
  onSet: (date: string) => void
  onCancel: () => void
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * ⏱ Inline date picker for setting a stash deadline, toggled from the Headline
 * when none is set. On confirm a Deadline box joins the bento grid. Reads the
 * active accent via the --acc bridge on the dashboard body.
 */
export function DeadlineStrip({ onSet, onCancel }: DeadlineStripProps) {
  const [date, setDate] = useState('')

  return (
    <div className="relative z-[1] mx-6 mb-2.5 flex shrink-0 animate-[fadeUp_200ms_ease-out] items-center gap-2.5 rounded-[11px] border border-line-hover bg-surface px-3.5 py-2.5">
      <span className="shrink-0 text-[13px]">⏱</span>
      <span className="shrink-0 text-xs text-t2">Target date for this stash</span>
      <input
        autoFocus
        type="date"
        value={date}
        min={todayISO()}
        onChange={(e) => setDate(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && date) onSet(date)
          if (e.key === 'Escape') onCancel()
        }}
        className="min-w-0 flex-1 rounded-lg border border-line-strong bg-input px-2.5 py-[5px] text-xs text-t1 outline-none [color-scheme:dark]"
      />
      <button
        onClick={() => { if (date) onSet(date) }}
        disabled={!date}
        className="shrink-0 rounded-[7px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] px-3 py-[5px] text-[11px] font-semibold text-[var(--acc)] transition-opacity duration-150 disabled:opacity-50"
      >
        Set deadline
      </button>
      <button
        onClick={onCancel}
        className="shrink-0 rounded-[7px] border border-line px-2.5 py-[5px] text-[11px] text-t3 transition-colors hover:text-t1"
      >
        Cancel
      </button>
    </div>
  )
}
