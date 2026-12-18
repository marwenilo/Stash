import type { CSSProperties } from 'react'
import type { StashColor } from '@stash/shared'

/**
 * Obsidian accent system. Each stash color resolves to a luminous {base},
 * a ~9% alpha {bg} fill, a {glow} for ambient light + shadows, and a poetic
 * {name}. Accents are tuned separately for the dark and light themes.
 */
export interface Accent {
  base: string
  bg: string
  glow: string
  name: string
}

export type ThemeMode = 'dark' | 'light'

export const ACCENT_DARK: Record<StashColor, Accent> = {
  blue:   { base: '#38BDF8', bg: 'rgba(56,189,248,0.09)',  glow: 'rgba(56,189,248,0.18)',  name: 'Cerulean' },
  teal:   { base: '#2DD4BF', bg: 'rgba(45,212,191,0.09)',  glow: 'rgba(45,212,191,0.15)',  name: 'Jade' },
  amber:  { base: '#FCD34D', bg: 'rgba(252,211,77,0.09)',  glow: 'rgba(252,211,77,0.18)',  name: 'Solar' },
  coral:  { base: '#FB923C', bg: 'rgba(251,146,60,0.09)',  glow: 'rgba(251,146,60,0.16)',  name: 'Flame' },
  purple: { base: '#C084FC', bg: 'rgba(192,132,252,0.09)', glow: 'rgba(192,132,252,0.18)', name: 'Orchid' },
  pink:   { base: '#F472B6', bg: 'rgba(244,114,182,0.09)', glow: 'rgba(244,114,182,0.15)', name: 'Blush' },
  green:  { base: '#6EE7B7', bg: 'rgba(110,231,183,0.09)', glow: 'rgba(110,231,183,0.15)', name: 'Mint' },
}

export const ACCENT_LIGHT: Record<StashColor, Accent> = {
  blue:   { base: '#0369A1', bg: 'rgba(3,105,161,0.10)',  glow: 'rgba(3,105,161,0.22)',  name: 'Cerulean' },
  teal:   { base: '#0F766E', bg: 'rgba(15,118,110,0.10)', glow: 'rgba(15,118,110,0.20)', name: 'Jade' },
  amber:  { base: '#A16207', bg: 'rgba(161,98,7,0.11)',   glow: 'rgba(161,98,7,0.22)',   name: 'Solar' },
  coral:  { base: '#C2410C', bg: 'rgba(194,65,12,0.10)',  glow: 'rgba(194,65,12,0.20)',  name: 'Flame' },
  purple: { base: '#7C3AED', bg: 'rgba(124,58,237,0.10)', glow: 'rgba(124,58,237,0.22)', name: 'Orchid' },
  pink:   { base: '#BE185D', bg: 'rgba(190,24,93,0.10)',  glow: 'rgba(190,24,93,0.20)',  name: 'Blush' },
  green:  { base: '#047857', bg: 'rgba(4,120,87,0.10)',   glow: 'rgba(4,120,87,0.20)',   name: 'Mint' },
}

export function getAccent(color: StashColor, mode: ThemeMode): Accent {
  return (mode === 'light' ? ACCENT_LIGHT : ACCENT_DARK)[color]
}

/** The luminous golden-link / star color (constant across themes). */
export const GOLDEN = '#FCD34D'

/**
 * CSS-variable bridge for the active stash's accent. Spread into a `style`
 * prop on a container; descendants read `var(--acc)`, `var(--acc-bg)`,
 * `var(--acc-glow)` (and `color-mix(... var(--acc) N%)` for border tints).
 * This is the one sanctioned use of inline style — it carries dynamic,
 * per-stash + per-theme color that static Tailwind classes can't express.
 */
export function accentVars(a: Accent): CSSProperties {
  return {
    '--acc': a.base,
    '--acc-bg': a.bg,
    '--acc-glow': a.glow,
  } as CSSProperties
}
