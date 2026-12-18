import { useState } from 'react'
import type { Stash, StashColor } from '@stash/shared'

const WEB_APP_URL = import.meta.env.VITE_WEB_APP_URL as string

// Map our 7 stash colors onto Chrome's tab-group palette.
const TAB_GROUP_COLOR: Record<StashColor, `${chrome.tabGroups.Color}`> = {
  blue: 'blue',
  teal: 'cyan',
  amber: 'yellow',
  coral: 'orange',
  purple: 'purple',
  pink: 'pink',
  green: 'green',
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export interface RestoreViewProps {
  stashes: Stash[]
  onRemoveTab: (stashId: string, tabId: string) => Promise<void>
}

export function RestoreView({ stashes, onRemoveTab }: RestoreViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(stashes[0]?.id ?? null)

  async function openAllTabs(stash: Stash) {
    const tabs = stash.tabs ?? []
    if (tabs.length === 0) return
    const created = await Promise.all(
      tabs.map((t) => chrome.tabs.create({ url: t.url, active: false })),
    )
    const tabIds = created
      .map((t) => t.id)
      .filter((id): id is number => typeof id === 'number')
    if (tabIds.length === 0) return
    // Group the restored tabs into a Chrome tab group colored by the stash.
    try {
      const groupId = await chrome.tabs.group({ tabIds })
      await chrome.tabGroups.update(groupId, {
        title: stash.name,
        color: TAB_GROUP_COLOR[stash.color],
      })
    } catch {
      // tabGroups unavailable (non-Chrome browser) — tabs are still opened.
    }
  }

  const nonEmpty = stashes.filter((s) => (s.tabs?.length ?? 0) > 0)

  if (nonEmpty.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <span className="text-2xl">📭</span>
        <p className="text-sm text-t2">No saved tabs yet.</p>
        <p className="text-xs text-t4">Use the Save tab to push open tabs into a stash.</p>
      </div>
    )
  }

  return (
    <ul className="flex flex-1 flex-col divide-y divide-[var(--border)] overflow-y-auto">
      {nonEmpty.map((stash) => {
        const tabs = stash.tabs ?? []
        const isExpanded = expandedId === stash.id
        return (
          <li key={stash.id}>
            {/* Stash header row */}
            <button
              onClick={() => setExpandedId(isExpanded ? null : stash.id)}
              className="flex w-full items-center gap-2.5 px-4 py-3 text-left transition-colors hover:bg-elevated"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: `var(--acc-${stash.color})` }}
              />
              <span className="text-base leading-none">{stash.icon}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-t1">{stash.name}</span>
              <span className="shrink-0 text-[11px] text-t3">
                {tabs.length} tab{tabs.length !== 1 ? 's' : ''}
              </span>
              <span className="shrink-0 text-t4">{isExpanded ? '▲' : '▼'}</span>
            </button>

            {/* Expanded tab list */}
            {isExpanded && (
              <div className="border-t border-line bg-surface px-4 py-3">
                <ul className="mb-2.5 flex flex-col gap-2">
                  {tabs.map((tab) => (
                    <li key={tab.id} className="group flex items-start gap-2">
                      <button
                        onClick={() => chrome.tabs.create({ url: tab.url, active: true })}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="block truncate text-xs text-t1 transition-colors group-hover:text-[var(--acc)]">
                          {tab.isGolden && <span className="mr-1 text-[var(--golden)]">★</span>}
                          {tab.title}
                        </span>
                        <span className="block truncate text-[10px] text-t4">{hostOf(tab.url)}</span>
                      </button>
                      <button
                        onClick={() => void onRemoveTab(stash.id, tab.id)}
                        title="Remove"
                        className="shrink-0 text-t4 opacity-0 transition-opacity hover:text-[var(--danger)] group-hover:opacity-100"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2">
                  <button
                    onClick={() => void openAllTabs(stash)}
                    className="flex-1 rounded-[9px] border border-line bg-elevated px-3 py-1.5 text-[11px] text-t2 transition-colors hover:border-line-hover hover:text-t1"
                  >
                    Open all {tabs.length}
                  </button>
                  <button
                    onClick={() =>
                      chrome.tabs.create({ url: `${WEB_APP_URL}/dashboard?stash=${stash.id}` })
                    }
                    className="flex-1 rounded-[9px] border border-line bg-elevated px-3 py-1.5 text-[11px] text-t2 transition-colors hover:border-line-hover hover:text-t1"
                  >
                    View in Stash →
                  </button>
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
