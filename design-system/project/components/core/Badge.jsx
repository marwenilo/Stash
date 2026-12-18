import React from 'react'

const ACCENT_DARK = {
  blue:   { base: '#5E9EF7', bg: 'rgba(94,158,247,0.13)'  },
  teal:   { base: '#34D49E', bg: 'rgba(52,212,158,0.12)'  },
  amber:  { base: '#F5B23E', bg: 'rgba(245,178,62,0.13)'  },
  coral:  { base: '#F47878', bg: 'rgba(244,120,120,0.13)' },
  purple: { base: '#B08FF5', bg: 'rgba(176,143,245,0.12)' },
  pink:   { base: '#EC8FBB', bg: 'rgba(236,143,187,0.12)' },
  green:  { base: '#5DD87E', bg: 'rgba(93,216,126,0.12)'  },
  golden: { base: '#F5B23E', bg: 'rgba(245,178,62,0.13)'  },
  red:    { base: '#F47878', bg: 'rgba(244,120,120,0.13)' },
  gray:   { base: '#9390B0', bg: 'rgba(147,144,176,0.12)' },
}

export function Badge({
  children,
  color = 'gray',
  size = 'md',
  style: styleProp = {},
}) {
  const palette = ACCENT_DARK[color] || ACCENT_DARK.gray

  const sizeMap = {
    sm: { fontSize: 'var(--text-xs)', padding: '2px 6px', borderRadius: '4px' },
    md: { fontSize: 'var(--text-xs)', padding: '3px 8px', borderRadius: '5px' },
    lg: { fontSize: 'var(--text-sm)', padding: '4px 10px', borderRadius: '7px' },
  }

  const style = {
    display: 'inline-flex',
    alignItems: 'center',
    fontFamily: 'var(--font-sans)',
    fontWeight: 'var(--weight-medium)',
    lineHeight: '1',
    backgroundColor: palette.bg,
    color: palette.base,
    border: `1px solid ${palette.base}30`,
    ...sizeMap[size] || sizeMap.md,
    ...styleProp,
  }

  return <span style={style}>{children}</span>
}
