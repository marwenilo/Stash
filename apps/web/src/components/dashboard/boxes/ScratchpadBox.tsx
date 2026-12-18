import { useEffect, useRef, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import type { Editor } from '@tiptap/react'
import type { RichDoc, Scratchpad } from '@stash/shared'
import { plainTextToDoc } from '@stash/shared'
import { useDebouncedCallback } from '../../../hooks/useDebouncedCallback'
import { buildNoteExtensions } from '../../../lib/tiptap/extensions'
import { NoteToolbar } from './NoteToolbar'

export interface ScratchpadBoxProps {
  scratchpad?: Scratchpad
  onSave: (content: string, contentJson: RichDoc) => void
}

const PLACEHOLDER = 'Start writing… ⌘B bold · ## heading · - list · table · /callout'

/** The rich note's initial doc: stored JSON if present, else legacy plaintext lazily migrated. */
function initialDoc(scratchpad?: Scratchpad): RichDoc {
  if (scratchpad?.contentJson) return scratchpad.contentJson
  return plainTextToDoc(scratchpad?.content ?? '')
}

/**
 * Confluence-style rich note (TipTap). Source of truth is ProseMirror JSON
 * (`scratchpad.contentJson`); on every edit we debounce-save both the JSON and
 * a flattened plaintext mirror so search / export / CLI stay in sync.
 */
export function ScratchpadBox({ scratchpad, onSave }: ScratchpadBoxProps) {
  const [saved, setSaved] = useState(false)
  const onSaveRef = useRef(onSave)
  onSaveRef.current = onSave

  const debouncedSave = useDebouncedCallback((editor: Editor) => {
    // TipTap returns its JSONContent; the top-level node is always our RichDoc shape.
    const json = editor.getJSON() as RichDoc
    onSaveRef.current(editor.getText(), json)
    setSaved(true)
    setTimeout(() => setSaved(false), 1400)
  }, 800)

  const editor = useEditor({
    extensions: buildNoteExtensions(PLACEHOLDER),
    content: initialDoc(scratchpad),
    editorProps: { attributes: { class: 'note-prose' } },
    onUpdate: ({ editor }) => debouncedSave(editor),
  })

  // Swap content when switching to a different stash's note (no update echo → no autosave).
  useEffect(() => {
    if (editor) editor.commands.setContent(initialDoc(scratchpad), false)
    // Only re-run on stash change, not on every keystroke-driven scratchpad update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scratchpad?.id, editor])

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex shrink-0 items-center gap-2">
        <NoteToolbar editor={editor} />
        {saved && <span className="ml-auto shrink-0 text-[10px] tracking-[0.04em] text-t3">saved</span>}
      </div>
      <EditorContent
        editor={editor}
        className="note-scroll min-h-0 flex-1 cursor-text overflow-auto"
        onClick={() => editor?.chain().focus().run()}
      />
    </div>
  )
}
