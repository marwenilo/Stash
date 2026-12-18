import type { CSSProperties } from 'react'

export interface StashDotProps {
  /** Stash color — one of the 7 brand accent colors */
  color: 'blue' | 'teal' | 'amber' | 'coral' | 'purple' | 'pink' | 'green'
  /** Dot size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Extra styles */
  style?: CSSProperties
}
