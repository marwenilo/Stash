import { describe, expect, it } from 'vitest'

import {
  EMPTY_DOC,
  appendParagraph,
  docToPlainText,
  plainTextToDoc,
  type RichDoc,
} from './richDoc'

describe('plainTextToDoc', () => {
  it('turns each line into its own paragraph', () => {
    expect(plainTextToDoc('hello\nworld')).toEqual({
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'hello' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'world' }] },
      ],
    })
  })

  it('renders an empty line as an empty paragraph (no text child)', () => {
    expect(plainTextToDoc('a\n\nb')).toEqual({
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'a' }] },
        { type: 'paragraph' },
        { type: 'paragraph', content: [{ type: 'text', text: 'b' }] },
      ],
    })
  })

  it('returns a single empty paragraph for empty input', () => {
    expect(plainTextToDoc('')).toEqual({ type: 'doc', content: [{ type: 'paragraph' }] })
  })
})

describe('docToPlainText', () => {
  it('round-trips with plainTextToDoc for simple paragraphs', () => {
    expect(docToPlainText(plainTextToDoc('hello\nworld'))).toBe('hello\nworld')
  })

  it('flattens nested blocks (lists) to one line per leaf', () => {
    const doc: RichDoc = {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Title' }] },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'one' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'two' }] }] },
          ],
        },
      ],
    }
    expect(docToPlainText(doc)).toBe('Title\none\ntwo')
  })

  it('preserves inline marks as plain text', () => {
    const doc: RichDoc = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'bold', marks: [{ type: 'bold' }] },
            { type: 'text', text: ' and code', marks: [{ type: 'code' }] },
          ],
        },
      ],
    }
    expect(docToPlainText(doc)).toBe('bold and code')
  })

  it('returns an empty string for the empty doc and for nullish input', () => {
    expect(docToPlainText(EMPTY_DOC)).toBe('')
    expect(docToPlainText(null)).toBe('')
    expect(docToPlainText(undefined)).toBe('')
  })
})

describe('appendParagraph', () => {
  it('appends a paragraph to an existing doc', () => {
    const result = appendParagraph(plainTextToDoc('a'), 'b')
    expect(docToPlainText(result)).toBe('a\nb')
  })

  it('replaces the placeholder when appending to an empty doc', () => {
    const result = appendParagraph(EMPTY_DOC, 'first')
    expect(result.content).toHaveLength(1)
    expect(docToPlainText(result)).toBe('first')
  })

  it('treats null/undefined as an empty doc', () => {
    expect(docToPlainText(appendParagraph(null, 'x'))).toBe('x')
    expect(docToPlainText(appendParagraph(undefined, 'y'))).toBe('y')
  })

  it('does not mutate the input doc or the shared EMPTY_DOC constant', () => {
    const input = plainTextToDoc('keep')
    appendParagraph(input, 'new')
    expect(docToPlainText(input)).toBe('keep')
    expect(EMPTY_DOC.content).toHaveLength(1)
  })
})
