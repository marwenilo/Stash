import { useState } from 'react'
import { useExtensionAuth } from './hooks/useExtensionAuth'
import { useOpenTabs } from './hooks/useOpenTabs'
import { useExtensionStashes } from './hooks/useExtensionStashes'
import { SaveView } from './components/SaveView'
import { RestoreView } from './components/RestoreView'
import { SignedOut } from './components/SignedOut'

type View = 'save' | 'restore'

export function PopupApp() {
  const [view, setView] = useState<View>('save')
  const { user, loading: authLoading } = useExtensionAuth()
  const { tabs, loading: tabsLoading } = useOpenTabs()
  const { stashes, loading: stashesLoading, error, saveTabsToStash, removeTabFromStash } =
    useExtensionStashes(user?.id ?? null)

  const dataLoading = tabsLoading || stashesLoading
  const activeStashes = stashes.filter((s) => !s.isArchived)

  return (
    <div className="flex h-full flex-col bg-app" style={{ width: 360, minHeight: 480 }}>
      {/* Header */}
      <header className="flex items-center gap-2.5 border-b border-line bg-nav px-4 py-3">
        <span className="font-serif text-lg italic leading-none tracking-[-0.02em] text-t1">Stash</span>
        {user && (
          <span className="ml-auto max-w-[170px] truncate text-[11px] text-t3" title={user.email}>
            {user.email}
          </span>
        )}
      </header>

      {authLoading ? (
        <Centered>Loading…</Centered>
      ) : !user ? (
        <SignedOut />
      ) : (
        <>
          {/* Tab navigation */}
          <div className="flex border-b border-line">
            {(['save', 'restore'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
                  view === v
                    ? 'border-b-2 border-[var(--acc)] text-t1'
                    : 'border-b-2 border-transparent text-t3 hover:text-t2'
                }`}
              >
                {v === 'save' ? 'Save tabs' : 'Restore'}
              </button>
            ))}
          </div>

          {error ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center">
              <span className="text-2xl">⚠️</span>
              <p className="text-sm text-t2">Couldn’t reach your stashes.</p>
              <p className="text-[11px] text-t4">{error}</p>
            </div>
          ) : dataLoading ? (
            <Centered>Loading…</Centered>
          ) : view === 'save' ? (
            <SaveView openTabs={tabs} stashes={activeStashes} onSave={saveTabsToStash} />
          ) : (
            <RestoreView stashes={activeStashes} onRemoveTab={removeTabFromStash} />
          )}
        </>
      )}
    </div>
  )
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <span className="text-sm text-t3">{children}</span>
    </div>
  )
}
