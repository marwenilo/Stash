import { describe, expect, it, vi } from 'vitest'

import { formatDate, formatDuration, generateAvatarInitials, sleep } from './index'

describe('formatDuration', () => {
  it('renders sub-minute durations in seconds only', () => {
    expect(formatDuration(0)).toBe('0s')
    expect(formatDuration(5)).toBe('5s')
    expect(formatDuration(59)).toBe('59s')
  })

  it('renders sub-hour durations as minutes + seconds', () => {
    expect(formatDuration(60)).toBe('1m 0s')
    expect(formatDuration(90)).toBe('1m 30s')
    expect(formatDuration(3599)).toBe('59m 59s')
  })

  it('drops seconds once an hour is reached', () => {
    expect(formatDuration(3600)).toBe('1h 0m')
    expect(formatDuration(3661)).toBe('1h 1m')
    expect(formatDuration(7325)).toBe('2h 2m')
  })
})

describe('generateAvatarInitials', () => {
  it('takes the first letter of the first two words, uppercased', () => {
    expect(generateAvatarInitials('John Doe')).toBe('JD')
    expect(generateAvatarInitials('ada lovelace')).toBe('AL')
  })

  it('handles single-word names', () => {
    expect(generateAvatarInitials('Madonna')).toBe('M')
  })

  it('ignores words beyond the first two', () => {
    expect(generateAvatarInitials('Jean Paul Sartre')).toBe('JP')
  })

  it('returns an empty string for an empty name', () => {
    expect(generateAvatarInitials('')).toBe('')
  })
})

describe('formatDate', () => {
  it('formats an ISO timestamp into a human-readable, locale-independent string containing the year', () => {
    const out = formatDate('2024-06-15T12:00:00Z')
    expect(typeof out).toBe('string')
    expect(out).toContain('2024')
    // It should be a rendered date, not the raw ISO input.
    expect(out).not.toBe('2024-06-15T12:00:00Z')
  })
})

describe('sleep', () => {
  it('resolves only after the given delay elapses', async () => {
    vi.useFakeTimers()
    try {
      let resolved = false
      const pending = sleep(100).then(() => {
        resolved = true
      })

      await vi.advanceTimersByTimeAsync(99)
      expect(resolved).toBe(false)

      await vi.advanceTimersByTimeAsync(1)
      await pending
      expect(resolved).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })
})
