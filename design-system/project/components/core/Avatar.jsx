import React from 'react'

const COLOR_MAP = {
  blue:   '#5E9EF7',
  teal:   '#34D49E',
  amber:  '#F5B23E',
  coral:  '#F47878',
  purple: '#B08FF5',
  pink:   '#EC8FBB',
  green:  '#5DD87E',
}

const BG_MAP = {
  blue:   'rgba(94,158,247,0.18)',
  teal:   'rgba(52,212,158,0.16)',
  amber:  'rgba(245,178,62,0.18)',
  coral:  'rgba(244,120,120,0.18)',
  purple: 'rgba(176,143,245,0.18)',
  pink:   'rgba(236,143,187,0.16)',
  green:  'rgba(93,216,126,0.16)',
}

const SIZE_MAP = { sm: 24, md: 32, lg: 40, xl: 48 }

export function Avatar({ initials, color, src, size = 'md', style: styleProp = {} }) {
  const px = SIZE_MAP[size] || SIZE_MAP.md
  const fg = color && COLOR_MAP[color] ? COLOR_MAP[color] : '#9390B0'
  const bg = color && BG_MAP[color] ? BG_MAP[color] : 'rgba(147,144,176,0.18)'
  const fontSize = px < 32 ? 'var(--text-xs)' : px < 40 ? 'var(--text-sm)' : 'var(--text-base)'

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: px,
    height: px,
    borderRadius: '50%',
    flexShrink: 0,
    overflow: 'hidden',
    fontFamily: 'var(--font-sans)',
    fontWeight: 'var(--weight-semibold)',
    fontSize,
    lineHeight: '1',
    ...styleProp,
  }

  if (src) {
    return (
      <span style={baseStyle}>
        <img src={src} alt={initials} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </span>
    )
  }

  return (
    <span style={{ ...baseStyle, backgroundColor: bg, color: fg, border: `1px solid ${fg}30` }}>
      {initials ? initials.slice(0, 2).toUpperCase() : '?'}
    </span>
  )
}
