import type { ReactNode } from 'react'

export interface EmptyBoxProps {
  icon: string
  line1: string
  line2?: string
  action?: ReactNode
}

/** Centered empty state for a dashboard box — icon + prompt + optional action. */
export function EmptyBox({ icon, line1, line2, action }: EmptyBoxProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center opacity-55">
      <span className="mb-0.5 text-[26px] leading-none" aria-hidden>{icon}</span>
      <span className="text-[13px] font-medium text-t2">{line1}</span>
      {line2 && <span className="text-[11px] leading-normal text-t3">{line2}</span>}
      {action}
    </div>
  )
}
