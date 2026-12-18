import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Tab } from '@stash/shared'
import { isTabStale, rowToTab } from './useTabs'

vi.mock('../lib/supabase', () => ({ supabase: {} }))

const DAY_MS = 24 * 60 * 60 * 1000
const NOW = new Date('2026-06-15T12:00:00.000Z')

function daysAgo(days: number, extraMs = 0): string {
  return new Date(NOW.getTime() - days * DAY_MS - extraMs).toISOString()
}

function makeTab(overrides: Partial<Tab>): Tab {
  return {
    id: 'tab-1',
    stashId: 'stash-1',
    url: 'https://example.com',
    title: 'example.com',
    isGolden: false,
    addedAt: NOW.toISOString(),
    addedFrom: 'manual',
    openedAt: null,
    ...overrides,
  }
}

describe('rowToTab', () => {
  it('maps a row to a Tab', () => {
    expect(
      rowToTab({
        id: 'tab-1',
        stash_id: 'stash-1',
        user_id: 'user-1',
        url: 'https://example.com/a',
        title: 'Example',
        favicon: 'https://example.com/favicon.ico',
        is_golden: true,
        added_at: '2026-06-01T00:00:00.000Z',
        added_from: 'extension',
        opened_at: '2026-06-02T00:00:00.000Z',
      }),
    ).toEqual({
      id: 'tab-1',
      stashId: 'stash-1',
      url: 'https://example.com/a',
      title: 'Example',
      favicon: 'https://example.com/favicon.ico',
      isGolden: true,
      addedAt: '2026-06-01T00:00:00.000Z',
      addedFrom: 'extension',
      openedAt: '2026-06-02T00:00:00.000Z',
    })
  })

  it('maps a null favicon to undefined and a missing opened_at to null', () => {
    const tab = rowToTab({
      id: 'tab-1',
      stash_id: 'stash-1',
      user_id: 'user-1',
      url: 'https://example.com',
      title: 'example.com',
      favicon: null,
      is_golden: false,
      added_at: '2026-06-01T00:00:00.000Z',
      added_from: 'manual',
    })
    expect(tab.favicon).toBeUndefined()
    expect(tab.openedAt).toBeNull()
  })
})

describe('isTabStale', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('is false for a tab added exactly 14 days ago', () => {
    expect(isTabStale(makeTab({ addedAt: daysAgo(14) }))).toBe(false)
  })

  it('is true once an unopened tab is older than 14 days', () => {
    expect(isTabStale(makeTab({ addedAt: daysAgo(14, 1) }))).toBe(true)
  })

  it('measures from openedAt when the tab has been opened', () => {
    expect(isTabStale(makeTab({ addedAt: daysAgo(30), openedAt: daysAgo(1) }))).toBe(false)
  })

  it('never marks a golden tab stale', () => {
    expect(isTabStale(makeTab({ addedAt: daysAgo(30), isGolden: true }))).toBe(false)
  })
})
