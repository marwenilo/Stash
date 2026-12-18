import { useState } from 'react'
import type { DragEvent, KeyboardEvent } from 'react'
import type { Todo } from '@stash/shared'
import { ProgressRing } from '../ProgressRing'
import { EmptyBox } from '../EmptyBox'
import { BoxInput } from '../../ui/BoxInput'

export interface TodosBoxProps {
  todos: Todo[]
  onAdd: (text: string) => void
  onToggle: (todoId: string) => void
  onDelete: (todoId: string) => void
  onReorder: (orderedIds: string[]) => void
}

function splitLink(text: string): { text: string; link: string | null; host: string } {
  const m = text.match(/https?:\/\/\S+/)
  if (!m) return { text, link: null, host: '' }
  let host = 'link'
  try { host = new URL(m[0]).hostname.replace('www.', '') } catch { /* keep fallback */ }
  const cleaned = text.replace(m[0], '').trim() || host
  return { text: cleaned, link: m[0], host }
}

export function TodosBox({ todos, onAdd, onToggle, onDelete, onReorder }: TodosBoxProps) {
  const [input, setInput] = useState('')
  const [dragId, setDragId] = useState<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)

  const sorted = [...todos].sort((a, b) => a.order - b.order)
  const done = sorted.filter((t) => t.isDone).length
  const pct = sorted.length ? (done / sorted.length) * 100 : 0
  const upNextId = sorted.find((t) => !t.isDone)?.id

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !input.trim()) return
    onAdd(input.trim())
    setInput('')
  }
  function handleDrop(e: DragEvent<HTMLLIElement>, targetId: string) {
    e.preventDefault()
    if (dragId && dragId !== targetId) {
      const arr = [...sorted]
      const from = arr.findIndex((t) => t.id === dragId)
      const to = arr.findIndex((t) => t.id === targetId)
      const [moved] = arr.splice(from, 1)
      if (moved) arr.splice(to, 0, moved)
      onReorder(arr.map((t) => t.id))
    }
    setDragId(null)
    setDragOverId(null)
  }

  return (
    <div className="flex h-full flex-col gap-3">
      {sorted.length > 0 && (
        <div className="flex items-center gap-3">
          <ProgressRing pct={pct} done={done} total={sorted.length} />
          <div className="flex-1">
            <div className="mb-[3px] text-xs font-medium text-t2">
              {done === sorted.length ? 'All done ✓' : `${sorted.length - done} remaining`}
            </div>
            <div className="h-0.5 overflow-hidden rounded-full bg-elevated">
              <div className="h-full rounded-full bg-[var(--acc)] transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <EmptyBox icon="✅" line1="Nothing to do… yet" line2="Add your first todo and press Enter" />
      ) : (
        <ul className="flex flex-1 flex-col gap-1 overflow-auto">
          {sorted.map((todo) => {
            const upNext = todo.id === upNextId
            const { text, link, host } = splitLink(todo.text)
            const isDragOver = dragOverId === todo.id && dragId !== todo.id
            return (
              <li
                key={todo.id}
                draggable
                onDragStart={(e) => { setDragId(todo.id); e.dataTransfer.effectAllowed = 'move' }}
                onDragOver={(e) => { e.preventDefault(); setDragOverId(todo.id) }}
                onDrop={(e) => handleDrop(e, todo.id)}
                onDragEnd={() => { setDragId(null); setDragOverId(null) }}
                className={`group flex items-start gap-[7px] rounded-lg border transition-[background,border-color,opacity] duration-150 ${upNext ? 'px-1.5 py-[7px]' : 'px-1.5 py-[5px]'} ${
                  dragId === todo.id ? 'opacity-40' : ''
                } ${
                  isDragOver
                    ? 'border-transparent border-t-[var(--acc)] bg-[var(--acc-bg)]'
                    : upNext
                      ? 'border-[color-mix(in_srgb,var(--acc)_30%,transparent)] bg-[var(--acc-bg)]'
                      : 'border-transparent'
                }`}
              >
                <span className="mt-px flex shrink-0 cursor-grab flex-col gap-0.5 px-0.5 py-[3px] opacity-0 transition-opacity group-hover:opacity-40 active:cursor-grabbing">
                  {[0, 1, 2].map((i) => <span key={i} className="h-[1.5px] w-2.5 rounded-full bg-t3" />)}
                </span>
                <button
                  onClick={() => onToggle(todo.id)}
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-all duration-200 ${
                    todo.isDone
                      ? 'border-[var(--acc)] bg-[var(--acc-bg)] shadow-[0_0_6px_var(--acc-glow)]'
                      : 'border-line'
                  }`}
                >
                  {todo.isDone && <span className="text-[9px] font-extrabold leading-none text-[var(--acc)]">✓</span>}
                </button>
                <span className={`flex-1 text-[13px] leading-normal transition-all duration-200 ${
                  todo.isDone ? 'text-t4 line-through' : upNext ? 'font-medium text-t1' : 'text-t2 group-hover:text-t1'
                }`}>
                  {upNext && <span className="mb-px block text-[8px] font-extrabold uppercase tracking-[0.1em] text-[var(--acc)]">Up next</span>}
                  {text}
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-1.5 inline-flex items-center gap-[3px] rounded-[5px] border border-[color-mix(in_srgb,var(--acc)_30%,transparent)] bg-[var(--acc-bg)] px-1.5 py-px align-middle text-[10px] text-[var(--acc)] no-underline"
                    >
                      🔗 {host} ↗
                    </a>
                  )}
                </span>
                <button
                  onClick={() => onDelete(todo.id)}
                  className="shrink-0 text-[11px] text-danger opacity-0 transition-opacity group-hover:opacity-100"
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <BoxInput value={input} onChange={setInput} onKeyDown={handleKey} placeholder="Add a todo…" />
    </div>
  )
}
