/**
 * Minimal structural types for a ProseMirror / TipTap document plus pure,
 * dependency-free helpers shared by the web editor (TipTap) and the CLI.
 *
 * Kept free of any TipTap import on purpose: `@stash/shared` must stay
 * installable by the CLI and extension without pulling the editor in.
 * The rich note is stored as one of these docs in `scratchpads.content_json`;
 * a flattened plaintext mirror lives in `scratchpads.content` for search,
 * Markdown export, and `stash note` from the CLI.
 */

export interface RichMark {
  type: string
  attrs?: Record<string, unknown>
}

export interface RichTextNode {
  type: string
  attrs?: Record<string, unknown>
  content?: RichTextNode[]
  text?: string
  marks?: RichMark[]
}

export interface RichDoc {
  type: 'doc'
  content: RichTextNode[]
}

/** An empty document: a single empty paragraph (matches what TipTap renders for a blank editor). */
export const EMPTY_DOC: RichDoc = { type: 'doc', content: [{ type: 'paragraph' }] }

/** A paragraph node — empty text yields an empty paragraph (no text child), as ProseMirror expects. */
function paragraph(text: string): RichTextNode {
  return text ? { type: 'paragraph', content: [{ type: 'text', text }] } : { type: 'paragraph' }
}

/** True when the doc is just the single empty placeholder paragraph. */
function isEmptyPlaceholder(doc: RichDoc): boolean {
  return doc.content.length === 1 && doc.content[0]?.type === 'paragraph' && !doc.content[0]?.content
}

/**
 * Build a doc from plain text — each line becomes its own paragraph. Used to
 * lazily migrate legacy plaintext scratchpads into the rich editor on first open.
 */
export function plainTextToDoc(text: string): RichDoc {
  if (!text) return { type: 'doc', content: [{ type: 'paragraph' }] }
  return { type: 'doc', content: text.split('\n').map(paragraph) }
}

const INLINE = new Set(['text', 'hardBreak'])

/** Concatenate the inline text within a node (text leaves + soft breaks). */
function inlineText(node: RichTextNode): string {
  if (node.type === 'text') return node.text ?? ''
  if (node.type === 'hardBreak') return ' '
  return (node.content ?? []).map(inlineText).join('')
}

/** Flatten one node into its plaintext lines (one line per leaf block). */
function nodeLines(node: RichTextNode): string[] {
  if (node.type === 'text') return node.text ? [node.text] : []
  const children = node.content ?? []
  const childrenInline = children.length > 0 && children.every((c) => INLINE.has(c.type))
  // A leaf block (paragraph, heading, codeBlock, table cell…) — render as one line.
  if (childrenInline) {
    const line = children.map(inlineText).join('')
    return line ? [line] : []
  }
  // A container (lists, blockquotes, tables, callouts…) — flatten its children.
  return children.flatMap(nodeLines)
}

/**
 * Flatten a rich doc back to plain text — one line per leaf block. Lossy by
 * design; it exists only to keep the searchable / exportable `content` mirror
 * in sync with the rich `content_json`.
 */
export function docToPlainText(doc: RichDoc | null | undefined): string {
  if (!doc?.content) return ''
  return doc.content.flatMap(nodeLines).join('\n').trim()
}

/**
 * Append a paragraph of `text` to the end of a doc, returning a new doc
 * (never mutates the input). If the doc is empty/placeholder, the paragraph
 * replaces the placeholder. Used by the CLI `stash note` append.
 */
export function appendParagraph(doc: RichDoc | null | undefined, text: string): RichDoc {
  const base = doc?.content?.length ? doc : EMPTY_DOC
  const content = isEmptyPlaceholder(base) ? [] : [...base.content]
  content.push(paragraph(text))
  return { type: 'doc', content }
}
