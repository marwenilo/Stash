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

const GLOW_MAP = {
  blue:   'rgba(94,158,247,0.4)',
  teal:   'rgba(52,212,158,0.35)',
  amber:  'rgba(245,178,62,0.4)',
  coral:  'rgba(244,120,120,0.4)',
  purple: 'rgba(176,143,245,0.4)',
  pink:   'rgba(236,143,187,0.35)',
  green:  'rgba(93,216,126,0.35)',
}

export function StashDot({ color = 'blue', size = 'md', glow = false, style: styleProp = {} }) {
  const sizeMap = { xs: 6, sm: 8, md: 10, lg: 14, xl: 18 }
  const px = sizeMap[size] || sizeMap.md
  const base = COLOR_MAP[color] || COLOR_MAP.blue
  const glowColor = GLOW_MAP[color] || GLOW_MAP.blue

  return (
    <span
      style={{
        display: 'inline-block',
        width: px,
        height: px,
        borderRadius: '50%',
        backgroundColor: base,
        flexShrink: 0,
        boxShadow: glow ? `0 0 ${px}px ${glowColor}` : 'none',
        ...styleProp,
      }}
    />
  )
}
