import type { CSSProperties, ReactNode } from 'react'

export interface BadgeProps {
  /** Badge label */
  children: ReactNode
  /** Color — any stash color, 'gray', 'golden', or 'red' */
  color?: 'blue' | 'teal' | 'amber' | 'coral' | 'purple' | 'pink' | 'green' | 'gray' | 'golden' | 'red'
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Extra styles */
  style?: CSSProperties
}
