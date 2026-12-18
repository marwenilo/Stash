import { describe, expect, it, vi } from 'vitest'
import { rowToPerson } from './usePeople'

vi.mock('../lib/supabase', () => ({ supabase: {} }))

describe('rowToPerson', () => {
  it('maps a row to a Person', () => {
    expect(
      rowToPerson({
        id: 'person-1',
        stash_id: 'stash-1',
        user_id: 'user-1',
        name: 'Ada Lovelace',
        role: 'Reviewer',
        email: 'ada@example.com',
        avatar_initials: 'AL',
        avatar_color: 'purple',
      }),
    ).toEqual({
      id: 'person-1',
      stashId: 'stash-1',
      name: 'Ada Lovelace',
      role: 'Reviewer',
      email: 'ada@example.com',
      avatarInitials: 'AL',
      avatarColor: 'purple',
    })
  })

  it('maps a null role and email to undefined', () => {
    const person = rowToPerson({
      id: 'person-1',
      stash_id: 'stash-1',
      user_id: 'user-1',
      name: 'Ada Lovelace',
      role: null,
      email: null,
      avatar_initials: 'AL',
      avatar_color: 'purple',
    })
    expect(person.role).toBeUndefined()
    expect(person.email).toBeUndefined()
  })
})
