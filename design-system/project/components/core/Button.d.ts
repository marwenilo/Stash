import type { ButtonHTMLAttributes, ReactNode, CSSProperties } from 'react'

/**
 * @startingPoint section="Components" subtitle="Button — primary, secondary, ghost, danger × three sizes" viewport="700x120"
 */
export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  /** Visual style variant */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  /** Size — sm / md / lg */
  size?: 'sm' | 'md' | 'lg'
  /** Button label or icon+label content */
  children: ReactNode
  /** Additional inline styles */
  style?: CSSProperties
}
