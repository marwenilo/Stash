import { describe, expect, it, vi } from 'vitest'
import type { RichDoc } from '@stash/shared'
import { EMPTY_DOC } from '@stash/shared'
import { rowToScratchpad, toJson } from './useScratchpad'

vi.mock('../lib/supabase', () => ({ supabase: {} }))

const DOC_JSON = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello' }] }],
}

const BASE_ROW = {
  id: 'pad-1',
  stash_id: 'stash-1',
  user_id: 'user-1',
  content: 'hello',
  updated_at: '2026-06-01T00:00:00.000Z',
}

describe('rowToScratchpad', () => {
  it('maps a row with a rich doc to a Scratchpad', () => {
    expect(rowToScratchpad({ ...BASE_ROW, content_json: DOC_JSON })).toEqual({
      id: 'pad-1',
      stashId: 'stash-1',
      content: 'hello',
      contentJson: DOC_JSON,
      updatedAt: '2026-06-01T00:00:00.000Z',
    })
  })

  it('maps a null content_json to null', () => {
    expect(rowToScratchpad({ ...BASE_ROW, content_json: null }).contentJson).toBeNull()
  })

  it('maps JSON that is not a rich doc to null', () => {
    expect(rowToScratchpad({ ...BASE_ROW, content_json: { type: 'paragraph' } }).contentJson).toBeNull()
    expect(rowToScratchpad({ ...BASE_ROW, content_json: { type: 'doc' } }).contentJson).toBeNull()
    expect(rowToScratchpad({ ...BASE_ROW, content_json: 'hello' }).contentJson).toBeNull()
  })
})

describe('toJson', () => {
  it('matches a JSON round-trip for the empty doc', () => {
    const roundTrip: unknown = JSON.parse(JSON.stringify(EMPTY_DOC))
    expect(toJson(EMPTY_DOC)).toStrictEqual(roundTrip)
  })

  it('matches a JSON round-trip for a doc with marks and attrs', () => {
    const doc: RichDoc = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [
            {
              type: 'text',
              text: 'Launch',
              marks: [{ type: 'link', attrs: { href: 'https://example.com', target: null } }],
            },
          ],
        },
      ],
    }
    const roundTrip: unknown = JSON.parse(JSON.stringify(doc))
    expect(toJson(doc)).toStrictEqual(roundTrip)
  })

  it('drops undefined, function and symbol object values like JSON.stringify', () => {
    expect(toJson({ a: 1, b: undefined, c: () => 1, d: Symbol('x') })).toStrictEqual({ a: 1 })
  })

  it('turns undefined, functions, symbols and non-finite numbers in arrays into null', () => {
    expect(toJson([1, undefined, () => 1, Symbol('x'), Number.NaN, Infinity])).toStrictEqual([1, null, null, null, null, null])
  })
})
