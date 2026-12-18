import { useState } from 'react'
import type { KeyboardEvent } from 'react'

export interface QuickCaptureProps {
  onCapture: (raw: string) => void
  isEmpty?: boolean
}

const HINT_CHIP =
  'cursor-pointer bg-transparent p-0 text-[11px] font-medium text-[var(--acc)] underline decoration-[color-mix(in_srgb,var(--acc)_50%,transparent)] underline-offset-2'

/**
 * ⚡ One omni-input above the grid. A link becomes a tab, a short line becomes
 * a todo, a long/multiline note goes to the scratchpad — all routed through
 * useStashWorkspace.quickCapture. Reads the active accent from the --acc bridge
 * set on the dashboard body; focus lights the border + glow via focus-within.
 */
export function QuickCapture({ onCapture, isEmpty = false }: QuickCaptureProps) {
  const [value, setValue] = useState('')

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !value.trim()) return
    onCapture(value)
    setValue('')
  }

  return (
    <div className="relative z-[1] mx-6 mb-2.5 shrink-0">
      <div className="group flex items-center gap-2.5 rounded-[11px] border border-line bg-surface px-3.5 py-2 transition-all duration-200 ease-out focus-within:border-[color-mix(in_srgb,var(--acc)_50%,transparent)] focus-within:bg-input focus-within:shadow-[0_0_16px_var(--acc-glow)]">
        <span className="shrink-0 text-[13px] text-t3 transition-colors duration-200 group-focus-within:text-[var(--acc)]">⚡</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Capture anything — a link becomes a tab, text becomes a todo, long notes go to scratchpad"
          className="min-w-0 flex-1 border-none bg-transparent text-[13px] text-t1 outline-none placeholder:text-t4"
        />
        <kbd className="shrink-0 rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[9px] text-t4 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100">
          ↵
        </kbd>
      </div>
      {isEmpty && (
        <div className="flex animate-[fadeUp_300ms_ease-out] flex-wrap items-center gap-1.5 px-3.5 pt-[7px] text-[11px] text-t3">
          <span className="text-[10px]">✨</span>
          <span>This stash is empty — try it:</span>
          <button className={HINT_CHIP} onClick={() => onCapture('react.dev')}>paste a link</button>
          <span className="text-t4">→ becomes a tab ·</span>
          <button className={HINT_CHIP} onClick={() => onCapture('Review the design tokens')}>type a task</button>
          <span className="text-t4">→ becomes a todo</span>
        </div>
      )}
    </div>
  )
}
