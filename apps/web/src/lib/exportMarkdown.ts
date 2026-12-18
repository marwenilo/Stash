import type { Stash, Tab, Todo, Scratchpad, Person } from '@stash/shared'

export interface StashEntities {
  tabs: Tab[]
  todos: Todo[]
  scratchpad: Scratchpad | null
  people: Person[]
}

/** Render a stash plus its workspace contents to portable Markdown (used by the settings drawer's export). */
export function stashToMarkdown(stash: Stash, { tabs, todos, scratchpad, people }: StashEntities): string {
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  const lines: string[] = []
  lines.push(`# ${stash.icon} ${stash.name}`)
  if (stash.description) lines.push(`> ${stash.description}`)
  lines.push(`\n_Exported ${date}_\n`)

  if (stash.deadline) {
    const diff = Math.ceil((new Date(stash.deadline).getTime() - Date.now()) / 86_400_000)
    const status =
      diff < 0 ? `Overdue by ${Math.abs(diff)} days`
        : diff === 0 ? 'Due today'
        : diff === 1 ? 'Due tomorrow'
        : `${diff} days left`
    lines.push('## ⏱ Deadline')
    lines.push(
      `**${new Date(stash.deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}** — ${status}\n`,
    )
  }

  const golden = tabs.filter((t) => t.isGolden)
  if (golden.length) {
    lines.push('## ★ Golden Links')
    golden.forEach((t) => lines.push(`- [${t.title}](${t.url})`))
    lines.push('')
  }

  if (tabs.length) {
    lines.push(`## 🔗 Tabs (${tabs.length})`)
    tabs.forEach((t) => lines.push(`- ${t.isGolden ? '★ ' : ''}[${t.title}](${t.url})`))
    lines.push('')
  }

  if (todos.length) {
    const done = todos.filter((t) => t.isDone).length
    lines.push(`## ✅ Todos (${done}/${todos.length} done)`)
    todos.forEach((t) => lines.push(`- [${t.isDone ? 'x' : ' '}] ${t.text}`))
    lines.push('')
  }

  if (scratchpad?.content?.trim()) {
    lines.push('## 📝 Scratchpad')
    lines.push(scratchpad.content.trim())
    lines.push('')
  }

  if (people.length) {
    lines.push('## 👥 People')
    people.forEach((p) => lines.push(`- **${p.name}**${p.role ? ` — ${p.role}` : ''}`))
    lines.push('')
  }

  return lines.join('\n')
}
