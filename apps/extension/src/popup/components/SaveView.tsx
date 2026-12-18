import { useState } from 'react'
import type { Stash, Tab } from '@stash/shared'
import type { OpenTab } from '../hooks/useOpenTabs'

const WEB_APP_URL = import.meta.env.VITE_WEB_APP_URL as string

export interface SaveViewProps {
  openTabs: OpenTab[]
  stashes: Stash[]
  onSave: (stashId: string, tabs: Tab[]) => Promise<void>
}

export function SaveView({ openTabs, stashes, onSave }: SaveViewProps) {
  const [selected, setSelected] = useState<Set<number>>(() => new Set(openTabs.map((t) => t.id)))
  const [targetStashId, setTargetStashId] = useState(stashes[0]?.id ?? '')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  function toggleAll() {
    setSelected((prev) =>
      prev.size === openTabs.length ? new Set() : new Set(openTabs.map((t) => t.id)),
    )
  }

  function toggleTab(id: number) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleSave() {
    const tabs: Tab[] = openTabs
      .filter((t) => selected.has(t.id))
      .map((t) => ({
        id: crypto.randomUUID(),
        stashId: targetStashId,
        url: t.url,
        title: t.title,
        favicon: t.favIconUrl,
        isGolden: false,
        addedAt: new Date().toISOString(),
        addedFrom: 'extension' as const,
      }))
    setSaving(true)
    try {
      await onSave(targetStashId, tabs)
      setSaved(true)
      setTimeout(() => setSaved(false), 2400)
    } catch {
      // Error surfaced by the parent's `error` state; leave the view editable.
    } finally {
      setSaving(false)
    }
  }

  const selectedCount = selected.size
  const allSelected = selectedCount === openTabs.length
  const targetStash = stashes.find((s) => s.id === targetStashId)

  if (saved) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <span className="text-3xl">✅</span>
        <p className="font-medium text-t1">
          {selectedCount} tab{selectedCount !== 1 ? 's' : ''} saved
        </p>
        <p className="text-sm text-t3">{targetStash?.name}</p>
        <button
          onClick={() =>
            chrome.tabs.create({ url: `${WEB_APP_URL}/dashboard?stash=${targetStashId}` })
          }
          className="mt-1 rounded-[10px] border border-line-hover bg-elevated px-4 py-2 text-xs font-medium text-t2 transition-colors hover:border-line-strong hover:text-t1"
        >
          View in Stash →
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Tab list header */}
      <div className="flex items-center justify-between px-4 py-2 text-[11px] text-t3">
        <span>
          {openTabs.length} open tab{openTabs.length !== 1 ? 's' : ''}
        </span>
        <button onClick={toggleAll} className="transition-colors hover:text-t1">
          {allSelected ? 'Deselect all' : 'Select all'}
        </button>
      </div>

      {/* Scrollable tab list */}
      <ul className="flex-1 overflow-y-auto border-t border-line">
        {openTabs.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-t4">No tabs open.</li>
        ) : (
          openTabs.map((tab) => {
            const isSel = selected.has(tab.id)
            return (
              <li
                key={tab.id}
                onClick={() => toggleTab(tab.id)}
                className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors hover:bg-elevated ${
                  isSel ? 'bg-surface' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSel}
                  onChange={() => toggleTab(tab.id)}
                  onClick={(e) => e.stopPropagation()}
                  className="shrink-0 accent-[var(--acc)]"
                />
                {tab.favIconUrl ? (
                  <img src={tab.favIconUrl} alt="" className="h-4 w-4 shrink-0 rounded-sm" />
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-sm bg-elevated" />
                )}
                <span className={`min-w-0 truncate text-sm ${isSel ? 'text-t1' : 'text-t2'}`}>
                  {tab.title}
                </span>
              </li>
            )
          })
        )}
      </ul>

      {/* Footer: stash picker + save button */}
      <div className="border-t border-line bg-nav p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="shrink-0 text-[11px] text-t3">Save to:</span>
          <select
            value={targetStashId}
            onChange={(e) => setTargetStashId(e.target.value)}
            className="flex-1 rounded-[9px] border border-line bg-input px-2 py-1.5 text-sm text-t1 outline-none transition-colors focus:border-line-strong"
          >
            {stashes.length === 0 && <option value="">No stashes — create one in Stash</option>}
            {stashes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {s.name}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={() => void handleSave()}
          disabled={selectedCount === 0 || !targetStashId || saving}
          className="w-full rounded-[11px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--acc)] shadow-[0_0_18px_var(--acc-glow)] transition-all hover:brightness-110 disabled:border-line disabled:bg-elevated disabled:text-t3 disabled:opacity-50 disabled:shadow-none"
        >
          {saving
            ? 'Saving…'
            : selectedCount === 0
              ? 'Select tabs to save'
              : `Save ${selectedCount} tab${selectedCount !== 1 ? 's' : ''}`}
        </button>
      </div>
    </div>
  )
}
