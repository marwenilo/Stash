import { describe, expect, it, vi } from 'vitest'
import { rowToShare } from './useShares'

vi.mock('../lib/supabase', () => ({ supabase: {} }))

describe('rowToShare', () => {
  it('maps a row to a SharedStash', () => {
    expect(
      rowToShare({
        id: 'share-1',
        stash_id: 'stash-1',
        created_by: 'user-1',
        token: 'tok-123',
        type: 'live',
        permission: 'view',
        password: 'pw-hash',
        expires_at: '2026-07-01T00:00:00.000Z',
        created_at: '2026-06-01T00:00:00.000Z',
      }),
    ).toEqual({
      id: 'share-1',
      stashId: 'stash-1',
      createdBy: 'user-1',
      token: 'tok-123',
      type: 'live',
      permission: 'view',
      password: 'pw-hash',
      expiresAt: '2026-07-01T00:00:00.000Z',
      createdAt: '2026-06-01T00:00:00.000Z',
    })
  })

  it('maps a null password and expires_at to undefined', () => {
    const share = rowToShare({
      id: 'share-1',
      stash_id: 'stash-1',
      created_by: 'user-1',
      token: 'tok-123',
      type: 'snapshot',
      permission: 'copy',
      password: null,
      expires_at: null,
      created_at: '2026-06-01T00:00:00.000Z',
    })
    expect(share.password).toBeUndefined()
    expect(share.expiresAt).toBeUndefined()
  })
})
