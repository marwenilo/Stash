import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { createLowlight } from 'lowlight'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import go from 'highlight.js/lib/languages/go'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import markdown from 'highlight.js/lib/languages/markdown'
import python from 'highlight.js/lib/languages/python'
import rust from 'highlight.js/lib/languages/rust'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'
import type { Extensions } from '@tiptap/react'
import { Callout } from './calloutNode'

// Curated language set (each registers its own aliases, e.g. js, ts, sh, html)
// — far smaller than lowlight's `common` (~37 langs) which bloated the bundle.
const lowlight = createLowlight()
lowlight.register({ bash, css, go, javascript, json, markdown, python, rust, sql, typescript, xml, yaml })

/**
 * The Confluence-blocks extension set for the note editor: StarterKit basics
 * (headings, marks, lists, quote, divider, history) + links, placeholder,
 * task checklists, tables, syntax-highlighted code blocks, and our Callout node.
 * StarterKit's plain codeBlock is disabled so CodeBlockLowlight owns code blocks.
 */
export function buildNoteExtensions(placeholder: string): Extensions {
  return [
    StarterKit.configure({ codeBlock: false }),
    Link.configure({
      openOnClick: false,
      autolink: true,
      HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: '_blank' },
    }),
    Placeholder.configure({ placeholder }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Table.configure({ resizable: true }),
    TableRow,
    TableHeader,
    TableCell,
    CodeBlockLowlight.configure({ lowlight }),
    Callout,
  ]
}
