import React from 'react'

export function Card({
  children,
  padding = 'md',
  shadow = 'sm',
  style: styleProp = {},
  onClick,
  ...props
}) {
  const [hovered, setHovered] = React.useState(false)

  const paddingMap = {
    none: '0',
    sm:   'var(--space-3)',
    md:   'var(--space-4)',
    lg:   'var(--space-6)',
  }

  const shadowMap = {
    none: 'none',
    xs:   'var(--shadow-xs)',
    sm:   'var(--shadow-sm)',
    md:   'var(--shadow-md)',
  }

  const isClickable = typeof onClick === 'function'

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: paddingMap[padding] || paddingMap.md,
        boxShadow: shadowMap[shadow] || shadowMap.sm,
        cursor: isClickable ? 'pointer' : 'default',
        transition: 'box-shadow var(--transition-fast), border-color var(--transition-fast)',
        borderColor: isClickable && hovered ? 'var(--border-strong)' : 'var(--border)',
        ...styleProp,
      }}
      {...props}
    >
      {children}
    </div>
  )
}
