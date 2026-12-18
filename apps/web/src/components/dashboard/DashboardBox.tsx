import type { CSSProperties, ReactNode } from 'react'

export interface DashboardBoxProps {
  title: string
  icon: string
  children: ReactNode
  actions?: ReactNode
  badge?: ReactNode
  className?: string
  style?: CSSProperties
}

/**
 * Obsidian bento box: a borderless-feeling surface that emerges from depth.
 * The UPPERCASE micro-header doubles as the grid drag handle (`.drag-handle`);
 * the body scrolls with a visible `.box-scroll` bar.
 */
export function DashboardBox({ title, icon, children, actions, badge, className, style }: DashboardBoxProps) {
  return (
    <div
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-200 hover:border-line-hover ${className ?? ''}`}
      style={style}
    >
      <div
        className="drag-handle group/handle flex shrink-0 cursor-grab select-none items-center gap-[7px] border-b border-line px-4 py-2.5 active:cursor-grabbing"
        title="Drag to rearrange · resize from the edges"
      >
        <span className="text-[10px] leading-none text-t4 transition-colors group-hover/handle:text-t2" aria-hidden>⠿</span>
        <span className="text-[13px] leading-none opacity-70" aria-hidden>{icon}</span>
        <span className="flex-1 text-[10px] font-bold uppercase tracking-[0.1em] text-t3">{title}</span>
        {badge != null && <span className="text-[10px] font-semibold tabular-nums text-t3">{badge}</span>}
        {actions && <div className="flex gap-1">{actions}</div>}
      </div>
      <div className="box-scroll flex-1 overflow-auto p-4">{children}</div>
    </div>
  )
}
