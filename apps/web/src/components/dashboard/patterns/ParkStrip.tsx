import { useState } from 'react'

export interface ParkStripProps {
  onSave: (note: string) => void
  onCancel: () => void
}

/**
 * 📌 Inline note input for parking the current session, toggled from the
 * Headline. Saving snapshots the open tabs (handled by useStashWorkspace.park)
 * so a future visit can resume exactly here. Reads the active accent via --acc.
 */
export function ParkStrip({ onSave, onCancel }: ParkStripProps) {
  const [note, setNote] = useState('')

  return (
    <div className="relative z-[1] mx-6 mb-2.5 flex shrink-0 animate-[fadeUp_200ms_ease-out] items-center gap-2.5 rounded-[11px] border border-line-hover bg-surface px-3.5 py-2.5">
      <span className="shrink-0 text-[13px]">📌</span>
      <input
        autoFocus
        value={note}
        onChange={(e) => setNote(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSave(note.trim())
          if (e.key === 'Escape') onCancel()
        }}
        placeholder="Leave a note for future you — where did you stop? what's next?"
        className="min-w-0 flex-1 border-none bg-transparent text-[13px] text-t1 outline-none placeholder:text-t4"
      />
      <button
        onClick={() => onSave(note.trim())}
        className="shrink-0 rounded-[7px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] px-3 py-[5px] text-[11px] font-semibold text-[var(--acc)]"
      >
        Park it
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
