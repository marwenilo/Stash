import { describe, expect, it, vi } from 'vitest'
import { rowToTodo } from './useTodos'

vi.mock('../lib/supabase', () => ({ supabase: {} }))

describe('rowToTodo', () => {
  it('maps a row to a Todo', () => {
    expect(
      rowToTodo({
        id: 'todo-1',
        stash_id: 'stash-1',
        user_id: 'user-1',
        text: 'Ship it',
        is_done: true,
        order: 3,
        created_at: '2026-06-01T00:00:00.000Z',
      }),
    ).toEqual({
      id: 'todo-1',
      stashId: 'stash-1',
      text: 'Ship it',
      isDone: true,
      order: 3,
      createdAt: '2026-06-01T00:00:00.000Z',
    })
  })
})
