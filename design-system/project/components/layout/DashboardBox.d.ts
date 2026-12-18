import type { ReactNode, CSSProperties } from 'react'

export interface DashboardBoxProps {
  /** Box header label — e.g. "Tabs", "Todos" */
  title: string
  /** Emoji icon shown before the title */
  icon: string
  /** Box body content */
  children: ReactNode
  /** Optional action buttons rendered in the header right side */
  actions?: ReactNode
  /** Extra styles on the outer wrapper */
  style?: CSSProperties
}
