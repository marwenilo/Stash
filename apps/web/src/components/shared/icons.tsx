/**
 * Obsidian UI iconography — inline stroke SVGs, 1.6–1.8 weight, round caps.
 * Emoji are used for *functional* identity (stash icon, box headers); these
 * monochrome glyphs are for UI actions. All accept a `size` (default 14).
 */

export interface IconProps {
  size?: number
  className?: string
}

function svgProps(size: number, strokeWidth = 1.8) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
}

export function SearchIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...svgProps(size)} className={className}>
      <circle cx="7" cy="7" r="5" />
      <line x1="11" y1="11" x2="14.5" y2="14.5" />
    </svg>
  )
}

export function ArchiveIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...svgProps(size)} className={className}>
      <rect x="1" y="3" width="14" height="3" rx="1" />
      <path d="M2 6v7a1 1 0 001 1h10a1 1 0 001-1V6" />
      <line x1="6" y1="10" x2="10" y2="10" />
    </svg>
  )
}

export function GearIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...svgProps(size)} className={className}>
      <circle cx="8" cy="8" r="2.5" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" />
    </svg>
  )
}

export function SunIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...svgProps(size, 1.6)} className={className}>
      <circle cx="8" cy="8" r="3.2" />
      <path d="M8 1v1.8M8 13.2V15M1 8h1.8M13.2 8H15M3.05 3.05l1.27 1.27M11.68 11.68l1.27 1.27M3.05 12.95l1.27-1.27M11.68 4.32l1.27-1.27" />
    </svg>
  )
}

export function MoonIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...svgProps(size, 1.6)} className={className}>
      <path d="M13.5 9.5A6 6 0 116.5 2.5a4.7 4.7 0 007 7z" />
    </svg>
  )
}

export function MenuIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...svgProps(size)} className={className}>
      <line x1="2" y1="4" x2="14" y2="4" />
      <line x1="2" y1="8" x2="14" y2="8" />
      <line x1="2" y1="12" x2="14" y2="12" />
    </svg>
  )
}

export function UserIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...svgProps(size)} className={className}>
      <circle cx="8" cy="6" r="3" />
      <path d="M2 14c0-3.314 2.686-6 6-6s6 2.686 6 6" />
    </svg>
  )
}
