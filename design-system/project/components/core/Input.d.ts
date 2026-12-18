import type { InputHTMLAttributes, CSSProperties } from 'react'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Label shown above the input */
  label?: string
  /** Helper text shown below (replaced by error when both present) */
  hint?: string
  /** Error message — turns border red */
  error?: string
  /** Compact or default size */
  size?: 'sm' | 'md'
  /** Extra container styles */
  style?: CSSProperties
}
