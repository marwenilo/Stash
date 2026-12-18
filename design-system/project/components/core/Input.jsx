import React from 'react'

export function Input({
  label,
  id,
  hint,
  error,
  size = 'md',
  style: styleProp = {},
  ...inputProps
}) {
  const [focused, setFocused] = React.useState(false)
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  const inputStyle = {
    width: '100%',
    fontFamily: 'var(--font-sans)',
    fontSize: size === 'sm' ? 'var(--text-xs)' : 'var(--text-sm)',
    fontWeight: 'var(--weight-regular)',
    color: 'var(--text-primary)',
    background: focused ? 'var(--bg-input)' : 'var(--bg-elevated)',
    border: `1px solid ${error ? 'rgba(244,120,120,0.5)' : focused ? 'var(--border-strong)' : 'var(--border)'}`,
    borderRadius: 'var(--radius-md)',
    padding: size === 'sm' ? '5px 10px' : '7px 12px',
    outline: 'none',
    transition: 'border-color var(--transition-fast), background var(--transition-fast)',
    boxSizing: 'border-box',
  }

  const labelStyle = {
    display: 'block',
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-xs)',
    fontWeight: 'var(--weight-semibold)',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '5px',
  }

  const hintStyle = {
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-xs)',
    color: error ? 'var(--color-danger)' : 'var(--text-placeholder)',
    marginTop: '4px',
    display: 'block',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', ...styleProp }}>
      {label && (
        <label htmlFor={inputId} style={labelStyle}>
          {label}
        </label>
      )}
      <input
        id={inputId}
        style={inputStyle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...inputProps}
      />
      {(hint || error) && (
        <span style={hintStyle}>{error || hint}</span>
      )}
    </div>
  )
}
