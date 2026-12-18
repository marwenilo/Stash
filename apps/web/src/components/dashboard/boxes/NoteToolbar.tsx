import type { Editor } from '@tiptap/react'

export interface NoteToolbarProps {
  editor: Editor | null
}

interface ToolItem {
  label: string
  title: string
  isActive?: () => boolean
  run: () => void
}

function buttonClass(active: boolean): string {
  return `flex h-6 min-w-[24px] items-center justify-center rounded-[5px] border px-1 text-[11px] font-semibold leading-none transition-colors ${
    active
      ? 'border-line-hover bg-elevated text-t1'
      : 'border-transparent text-t3 hover:bg-elevated hover:text-t1'
  }`
}

/** Confluence-style formatting toolbar driven off the live TipTap editor. */
export function NoteToolbar({ editor }: NoteToolbarProps) {
  if (!editor) return null
  const e = editor

  function setLink() {
    const prev = e.getAttributes('link').href
    const url = window.prompt('Link URL', typeof prev === 'string' ? prev : 'https://')
    if (url === null) return
    if (url.trim() === '') {
      e.chain().focus().unsetLink().run()
      return
    }
    e.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  const groups: ToolItem[][] = [
    [
      { label: 'B', title: 'Bold', isActive: () => e.isActive('bold'), run: () => e.chain().focus().toggleBold().run() },
      { label: 'I', title: 'Italic', isActive: () => e.isActive('italic'), run: () => e.chain().focus().toggleItalic().run() },
      { label: 'S', title: 'Strikethrough', isActive: () => e.isActive('strike'), run: () => e.chain().focus().toggleStrike().run() },
      { label: '</>', title: 'Inline code', isActive: () => e.isActive('code'), run: () => e.chain().focus().toggleCode().run() },
    ],
    [
      { label: 'H1', title: 'Heading 1', isActive: () => e.isActive('heading', { level: 1 }), run: () => e.chain().focus().toggleHeading({ level: 1 }).run() },
      { label: 'H2', title: 'Heading 2', isActive: () => e.isActive('heading', { level: 2 }), run: () => e.chain().focus().toggleHeading({ level: 2 }).run() },
      { label: 'H3', title: 'Heading 3', isActive: () => e.isActive('heading', { level: 3 }), run: () => e.chain().focus().toggleHeading({ level: 3 }).run() },
    ],
    [
      { label: '•', title: 'Bullet list', isActive: () => e.isActive('bulletList'), run: () => e.chain().focus().toggleBulletList().run() },
      { label: '1.', title: 'Numbered list', isActive: () => e.isActive('orderedList'), run: () => e.chain().focus().toggleOrderedList().run() },
      { label: '☑', title: 'Task list', isActive: () => e.isActive('taskList'), run: () => e.chain().focus().toggleTaskList().run() },
    ],
    [
      { label: '❝', title: 'Quote', isActive: () => e.isActive('blockquote'), run: () => e.chain().focus().toggleBlockquote().run() },
      { label: '{ }', title: 'Code block', isActive: () => e.isActive('codeBlock'), run: () => e.chain().focus().toggleCodeBlock().run() },
      { label: '—', title: 'Divider', run: () => e.chain().focus().setHorizontalRule().run() },
    ],
    [
      { label: '🔗', title: 'Link', isActive: () => e.isActive('link'), run: setLink },
      { label: '▦', title: 'Insert table', run: () => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
    ],
    [
      { label: 'ℹ', title: 'Info callout', isActive: () => e.isActive('callout', { variant: 'info' }), run: () => e.chain().focus().toggleCallout('info').run() },
      { label: '⚠', title: 'Warning callout', isActive: () => e.isActive('callout', { variant: 'warn' }), run: () => e.chain().focus().toggleCallout('warn').run() },
      { label: '💡', title: 'Tip callout', isActive: () => e.isActive('callout', { variant: 'tip' }), run: () => e.chain().focus().toggleCallout('tip').run() },
    ],
  ]

  return (
    <div className="flex flex-wrap items-center gap-0.5">
      {groups.map((group, gi) => (
        <div key={gi} className="flex items-center gap-0.5">
          {gi > 0 && <span className="mx-0.5 h-3.5 w-px bg-line" aria-hidden />}
          {group.map((item) => {
            const active = item.isActive?.() ?? false
            return (
              <button
                key={item.label}
                type="button"
                title={item.title}
                aria-label={item.title}
                aria-pressed={active}
                onMouseDown={(ev) => ev.preventDefault()}
                onClick={item.run}
                className={buttonClass(active)}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
