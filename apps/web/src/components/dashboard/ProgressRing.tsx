export interface ProgressRingProps {
  pct: number
  done: number
  total: number
  size?: number
}

/** Circular progress arc in the active accent, with done/total in the center. */
export function ProgressRing({ pct, done, total, size = 52 }: ProgressRingProps) {
  const stroke = 3
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - pct / 100)
  const c = size / 2

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={c} cy={c} r={r} fill="none" strokeWidth={stroke} style={{ stroke: 'var(--bg-elevated)' }} />
        <circle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-700 ease-out"
          style={{ stroke: 'var(--acc)', filter: 'drop-shadow(0 0 3px var(--acc-glow))' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[11px] font-bold leading-none text-[var(--acc)]">{done}</span>
        <span className="mt-px text-[8px] leading-none text-t3">/{total}</span>
      </div>
    </div>
  )
}
