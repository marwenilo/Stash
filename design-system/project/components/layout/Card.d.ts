import type { ReactNode, CSSProperties, MouseEventHandler } from 'react'

export interface CardProps {
  /** Card content */
  children: ReactNode
  /** Inner padding size */
  padding?: 'none' | 'sm' | 'md' | 'lg'
  /** Elevation shadow */
  shadow?: 'none' | 'xs' | 'sm' | 'md'
  /** Makes the card hoverable + clickable */
  onClick?: MouseEventHandler<HTMLDivElement>
  /** Extra styles */
  style?: CSSProperties
}
