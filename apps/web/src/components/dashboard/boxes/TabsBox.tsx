import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Tab } from '@stash/shared'
import { isTabStale } from '../../../queries/useTabs'
import { TabFavicon } from '../TabFavicon'
import { EmptyBox } from '../EmptyBox'
import { BoxInput } from '../../ui/BoxInput'

export interface TabsBoxProps {
  tabs: Tab[]
  onAdd: (url: string, title: string) => void
  onRemove: (tabId: string) => void
  onToggleGolden: (tabId: string) => void
  onOpen: (tabId: string) => void
  onSweep: () => void
}

function normalizeUrl(raw: string): string {
  const t = raw.trim()
  return t.startsWith('http') ? t : `https://${t}`
}
function titleFromUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] ?? ''
}

export function TabsBox({ tabs, onAdd, onRemove, onToggleGolden, onOpen, onSweep }: TabsBoxProps) {
  const [input, setInput] = useState('')
  const staleCount = tabs.filter(isTabStale).length

  const normalized = input.trim() ? normalizeUrl(input) : ''
  const isDup = normalized.length > 0 && tabs.some((t) => t.url === normalized)

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !input.trim()) return
    const url = normalizeUrl(input)
    onAdd(url, titleFromUrl(url))
    setInput('')
  }

  return (
    <div className="flex h-full flex-col gap-2.5">
      {tabs.length === 0 ? (
        <EmptyBox icon="🔗" line1="No tabs yet" line2="Paste a URL below and press Enter to add your first tab" />
      ) : (
        <ul className="flex flex-1 flex-col gap-px overflow-auto">
          {tabs.map((tab) => {
            const stale = isTabStale(tab)
            return (
              <li
                key={tab.id}
                className={`group flex items-center gap-2 rounded-[9px] border-l-2 border-l-transparent px-2.5 py-1.5 transition-all duration-150 hover:border-l-[color-mix(in_srgb,var(--acc)_60%,transparent)] hover:bg-elevated ${
                  stale ? 'opacity-50 group-hover:opacity-100' : ''
                }`}
              >
                <button
                  onClick={() => onToggleGolden(tab.id)}
                  title={tab.isGolden ? 'Unpin golden link' : 'Mark as golden link'}
                  className={`shrink-0 text-xs leading-none transition-all ${
                    tab.isGolden ? 'text-[#FCD34D] drop-shadow-[0_0_4px_rgba(252,211,77,0.6)]' : 'text-t4 hover:text-[#FCD34D]'
                  }`}
                >
                  ★
                </button>
                <TabFavicon url={tab.url} />
                <div className="min-w-0 flex-1">
                  <a
                    href={tab.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => onOpen(tab.id)}
                    className={`block truncate text-[13px] text-t2 no-underline transition-colors group-hover:text-t1 ${tab.isGolden ? 'font-medium' : ''}`}
                  >
                    {tab.title}
                  </a>
                  <span className="mt-px block truncate font-mono text-[10px] text-t4">{tab.url}</span>
                </div>
                {stale && <span className="shrink-0 text-[9px] italic text-t4">stale</span>}
                <button
                  onClick={() => onRemove(tab.id)}
                  title="Remove tab"
                  className="shrink-0 text-[11px] text-danger opacity-0 transition-opacity group-hover:opacity-100"
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <div>
        {staleCount > 0 && (
          <button
            onClick={onSweep}
            className="mb-1.5 rounded-md border border-dashed border-line px-2.5 py-[3px] text-[10px] font-semibold text-t3 transition-colors hover:border-[color-mix(in_srgb,var(--acc)_50%,transparent)] hover:text-[var(--acc)]"
          >
            🧹 Sweep {staleCount} stale tab{staleCount > 1 ? 's' : ''}
          </button>
        )}
        {isDup && <p className="mb-1 text-[10px] text-stash-amber">Already in this stash — will be duplicated.</p>}
        <BoxInput value={input} onChange={setInput} onKeyDown={handleKey} placeholder="Paste a URL and press Enter" type="url" />
      </div>
    </div>
  )
}
