import { useState } from 'react'
import type { CSSProperties } from 'react'
import { EmptyBox } from '../EmptyBox'

export interface DeadlineBoxProps {
  deadline: string | null
  onSet: (date: string) => void
  onClear: () => void
}

type Urgency = 'none' | 'over' | 'crit' | 'warn' | 'good'

const URGENCY_COLOR: Record<Urgency, string> = {
  over: '#FB923C',
  crit: '#F47878',
  warn: '#FCD34D',
  good: 'var(--acc)',
  none: 'var(--text-3)',
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}
function fmt(d: string): string {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function DeadlineBox({ deadline, onSet, onClear }: DeadlineBoxProps) {
  const [picking, setPicking] = useState(false)
  const [dateVal, setDateVal] = useState('')

  const diffMs = deadline ? new Date(deadline).getTime() - Date.now() : null
  const diffDays = diffMs != null ? Math.ceil(diffMs / 86_400_000) : null
  const overdue = diffMs != null && diffMs < 0

  let urgency: Urgency = 'none'
  if (diffDays != null) {
    urgency = overdue ? 'over' : diffDays <= 2 ? 'crit' : diffDays <= 7 ? 'warn' : 'good'
  }
  const uc = URGENCY_COLOR[urgency]

  const label =
    diffDays == null ? ''
      : overdue ? `Overdue ${Math.abs(diffDays)}d`
      : diffDays <= 0 ? 'Due today!'
      : diffDays === 1 ? 'Due tomorrow'
      : `${diffDays}d left`

  const ucStyle = { '--uc': uc } as CSSProperties

  return (
    <div className="flex h-full flex-col gap-2.5" style={ucStyle}>
      {!deadline ? (
        <EmptyBox icon="⏱" line1="No deadline" line2="Set a target date to track urgency" />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2">
          <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-t3">{overdue ? 'Overdue' : 'Deadline'}</div>
          <div className="font-serif text-[40px] font-bold leading-none tracking-[-0.02em] text-[var(--uc)] drop-shadow-[0_0_14px_color-mix(in_srgb,var(--uc)_34%,transparent)]">
            {overdue ? `-${Math.abs(diffDays ?? 0)}` : diffDays === 0 ? 'Today' : diffDays}
          </div>
          {diffDays !== 0 && <div className="text-xs text-t3">{overdue ? 'days overdue' : 'days'}</div>}
          <div className="text-[11px] text-t4">{fmt(deadline)}</div>
          <div className="rounded-full border border-[color-mix(in_srgb,var(--uc)_40%,transparent)] bg-[color-mix(in_srgb,var(--uc)_12%,transparent)] px-3 py-1 text-[11px] font-semibold text-[var(--uc)]">
            {label}
          </div>
        </div>
      )}

      {picking ? (
        <div className="mt-auto flex flex-col gap-1.5">
          <input
            type="date"
            value={dateVal}
            min={todayISO()}
            onChange={(e) => setDateVal(e.target.value)}
            className="w-full rounded-[9px] border border-line-strong bg-input px-[11px] py-[7px] text-xs text-t1 outline-none [color-scheme:dark]"
          />
          <div className="flex gap-1.5">
            <button
              onClick={() => { if (dateVal) { onSet(dateVal); setPicking(false) } }}
              className="flex-1 rounded-lg border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] py-1.5 text-xs font-semibold text-[var(--acc)]"
            >
              Set
            </button>
            <button
              onClick={() => { setPicking(false); setDateVal('') }}
              className="rounded-lg border border-line px-3 py-1.5 text-xs text-t3"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-auto flex gap-1.5">
          <button
            onClick={() => setPicking(true)}
            className="flex-1 rounded-lg border border-dashed border-line py-1.5 text-xs font-medium text-t3 transition-colors hover:border-[color-mix(in_srgb,var(--acc)_50%,transparent)] hover:text-[var(--acc)]"
          >
            {deadline ? 'Change' : 'Set deadline'}
          </button>
          {deadline && (
            <button onClick={onClear} className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-t3">
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  )
}
