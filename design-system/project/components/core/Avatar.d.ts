import type { CSSProperties } from 'react'

export interface AvatarProps {
  /** 1–2 character initials shown when no image src */
  initials?: string
  /** Stash color for the initials background */
  color?: 'blue' | 'teal' | 'amber' | 'coral' | 'purple' | 'pink' | 'green'
  /** Optional image URL — overrides initials */
  src?: string
  /** Avatar size */
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Extra styles */
  style?: CSSProperties
}
