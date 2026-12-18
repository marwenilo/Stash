import type { Stash } from '@stash/shared'
import { useAccent } from '../../context/ThemeContext'
import { accentVars } from '../../lib/accent'

export interface StashPillProps {
  stash: Stash
  active: boolean
  onClick: () => void
}

/** A stash switcher pill: color dot (glows when active) + name. */
export function StashPill({ stash, active, onClick }: StashPillProps) {
  const accent = useAccent(stash.color)

  return (
    <button
      onClick={onClick}
      style={accentVars(accent)}
      className={`group flex shrink-0 items-center gap-[7px] rounded-[9px] py-[5px] pl-[9px] pr-[11px] transition-all duration-150 ease-out ${
        active
          ? 'border border-[color-mix(in_srgb,var(--acc)_33%,transparent)] bg-[var(--acc-bg)]'
          : 'border border-transparent hover:bg-elevated'
      }`}
    >
      <span
        className={`h-[7px] w-[7px] shrink-0 rounded-full bg-[var(--acc)] transition-all duration-200 ${
          active
            ? 'opacity-100 shadow-[0_0_8px_1px_var(--acc-glow)]'
            : 'opacity-40 group-hover:opacity-100'
        }`}
      />
      <span
        className={`whitespace-nowrap text-[13px] tracking-[-0.01em] transition-colors duration-150 ${
          active
            ? 'font-medium text-t1'
            : 'font-normal text-t3 group-hover:text-t2'
        }`}
      >
        {stash.name}
      </span>
    </button>
  )
}
