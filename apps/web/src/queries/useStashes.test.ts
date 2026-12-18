import { describe, expect, it, vi } from 'vitest'
import { rowToStash } from './useStashes'

vi.mock('../lib/supabase', () => ({ supabase: {} }))

const BASE_ROW = {
  id: 'stash-1',
  user_id: 'user-1',
  name: 'Launch',
  description: 'Q3 launch',
  color: 'teal',
  icon: '🚀',
  is_archived: false,
  last_opened_at: '2026-06-10T00:00:00.000Z',
  created_at: '2026-06-01T00:00:00.000Z',
  updated_at: '2026-06-09T00:00:00.000Z',
}

describe('rowToStash', () => {
  it('maps a row to a Stash with empty relation stubs', () => {
    expect(
      rowToStash({
        ...BASE_ROW,
        deadline: '2026-07-01T00:00:00.000Z',
        parked_note: 'mid-review',
        parked_at: '2026-06-09T18:00:00.000Z',
        parked_tab_ids: ['tab-1'],
      }),
    ).toEqual({
      id: 'stash-1',
      userId: 'user-1',
      name: 'Launch',
      description: 'Q3 launch',
      color: 'teal',
      icon: '🚀',
      isArchived: false,
      lastOpenedAt: '2026-06-10T00:00:00.000Z',
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-09T00:00:00.000Z',
      deadline: '2026-07-01T00:00:00.000Z',
      parkedNote: 'mid-review',
      parkedAt: '2026-06-09T18:00:00.000Z',
      parkedTabIds: ['tab-1'],
      tabs: [],
      todos: [],
    })
  })

  it('maps a null description to undefined and missing optional columns to null', () => {
    const stash = rowToStash({ ...BASE_ROW, description: null })
    expect(stash.description).toBeUndefined()
    expect(stash.deadline).toBeNull()
    expect(stash.parkedNote).toBeNull()
    expect(stash.parkedAt).toBeNull()
    expect(stash.parkedTabIds).toBeNull()
  })
})
