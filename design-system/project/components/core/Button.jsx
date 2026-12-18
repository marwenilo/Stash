import React from 'react'

const BASE = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  fontFamily: 'var(--font-sans)',
  fontWeight: 'var(--weight-medium)',
  lineHeight: '1',
  border: 'none',
  cursor: 'pointer',
  userSelect: 'none',
  transition: 'background var(--transition-fast), color var(--transition-fast), border-color var(--transition-fast), opacity var(--transition-fast)',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
}

const VARIANTS = {
  primary: {
    background: 'rgba(255,255,255,0.1)',
    color: 'var(--text-primary)',
    border: '1px solid rgba(255,255,255,0.13)',
  },
  secondary: {
    background: 'var(--bg-elevated)',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-muted)',
    border: '1px solid transparent',
  },
  danger: {
    background: 'rgba(244,120,120,0.13)',
    color: 'var(--color-danger)',
    border: '1px solid rgba(244,120,120,0.3)',
  },
  accent: {
    background: 'rgba(176,143,245,0.13)',
    color: 'var(--color-stash-purple)',
    border: '1px solid rgba(176,143,245,0.3)',
  },
}

const HOVER_VARIANTS = {
  primary:   { background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.22)' },
  secondary: { background: 'var(--bg-elevated)', borderColor: 'var(--border-hover)' },
  ghost:     { background: 'var(--bg-elevated)', color: 'var(--text-secondary)', borderColor: 'var(--border)' },
  danger:    { background: 'rgba(244,120,120,0.2)', borderColor: 'rgba(244,120,120,0.5)' },
  accent:    { background: 'rgba(176,143,245,0.2)', borderColor: 'rgba(176,143,245,0.5)' },
}

const SIZES = {
  sm: { fontSize: 'var(--text-xs)', padding: '4px 10px', borderRadius: 'var(--radius-md)' },
  md: { fontSize: 'var(--text-sm)', padding: '7px 14px', borderRadius: 'var(--radius-md)' },
  lg: { fontSize: 'var(--text-base)', padding: '10px 18px', borderRadius: 'var(--radius-md)' },
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  type = 'button',
  style: styleProp = {},
  ...props
}) {
  const [hovered, setHovered] = React.useState(false)
  const variantStyle = VARIANTS[variant] || VARIANTS.primary
  const hoverStyle = hovered && !disabled ? (HOVER_VARIANTS[variant] || {}) : {}

  const style = {
    ...BASE,
    ...variantStyle,
    ...SIZES[size] || SIZES.md,
    ...hoverStyle,
    opacity: disabled ? 0.35 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
    ...styleProp,
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={style}
      {...props}
    >
      {children}
    </button>
  )
}
