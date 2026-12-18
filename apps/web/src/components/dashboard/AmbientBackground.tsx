import type { Stash } from '@stash/shared'
import { useAccent } from '../../context/ThemeContext'

export interface AmbientBackgroundProps {
  stash: Stash
}

/**
 * The "room" behind the dashboard: the active stash's accent bleeds from the
 * top via a radial gradient (recolors over 700ms on switch), with a giant
 * emoji watermark centered and the stash name set huge in serif italic,
 * bottom-right — both at ~3% opacity. Felt more than seen.
 */
export function AmbientBackground({ stash }: AmbientBackgroundProps) {
  const accent = useAccent(stash.color)

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 transition-[background] duration-700 ease-out"
        style={{
          background: `radial-gradient(ellipse 80% 55% at 50% -8%, ${accent.glow} 0%, transparent 70%)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none text-[28vw] leading-none opacity-[0.032]"
      >
        {stash.icon}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-3 right-4 z-0 max-w-[90%] select-none overflow-hidden whitespace-nowrap text-right font-serif text-[12vw] font-light leading-none tracking-[-0.03em] text-t1 opacity-[0.03]"
      >
        {stash.name}
      </div>
    </>
  )
}
