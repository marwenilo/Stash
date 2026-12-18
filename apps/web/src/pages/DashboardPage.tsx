import { useState, useEffect } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { AnimatePresence } from 'motion/react'
import { AUTO_ARCHIVE_DAYS, ARCHIVE_WARNING_DAYS } from '@stash/shared'
import type { Stash } from '@stash/shared'
import { TopNav } from '../components/shared/TopNav'
import { AmbientBackground } from '../components/dashboard/AmbientBackground'
import { Headline } from '../components/dashboard/Headline'
import { DashboardGrid } from '../components/dashboard/DashboardGrid'
import { QuickCapture } from '../components/dashboard/patterns/QuickCapture'
import { WelcomeBack } from '../components/dashboard/patterns/WelcomeBack'
import { ParkStrip } from '../components/dashboard/patterns/ParkStrip'
import { DeadlineStrip } from '../components/dashboard/patterns/DeadlineStrip'
import { ArchiveWarning } from '../components/dashboard/patterns/ArchiveWarning'
import { ShareModal } from '../components/stash/ShareModal'
import { NewStashModal } from '../components/stash/NewStashModal'
import { EditStashModal } from '../components/stash/EditStashModal'
import { CommandPalette } from '../components/shared/CommandPalette'
import { KeyboardShortcutsModal } from '../components/shared/KeyboardShortcutsModal'
import { useStashContext } from '../context/StashContext'
import { useAuthContext } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useAccent } from '../context/ThemeContext'
import { accentVars } from '../lib/accent'
import { useStashWorkspace } from '../hooks/useStashWorkspace'
import { useStashes, useArchiveStash } from '../queries/useStashes'
import { useShares, useCreateShare, useRevokeShare } from '../queries/useShares'

const WARNING_THRESHOLD_DAYS = AUTO_ARCHIVE_DAYS - ARCHIVE_WARNING_DAYS

function daysSince(isoDate: string): number {
  return Math.floor((Date.now() - new Date(isoDate).getTime()) / 86_400_000)
}

export default function DashboardPage() {
  const { activeStashId, setActiveStashId } = useStashContext()
  const { user } = useAuthContext()
  const toast = useToast()

  const { data: stashes = [], isLoading: stashesLoading } = useStashes()
  const archiveStashMut = useArchiveStash()
  const createShareMut = useCreateShare()
  const revokeShareMut = useRevokeShare()

  const visible = stashes.filter((s) => !s.isArchived)
  const activeStash =
    stashes.find((s) => s.id === activeStashId) ?? visible[0] ?? null
  const accent = useAccent(activeStash?.color ?? 'blue')

  const workspace = useStashWorkspace(activeStash)
  const { data: shareList = [] } = useShares(activeStash?.id ?? null)
  const activeShare = shareList[0]

  // ── overlays + inline strips ──
  const [newOpen, setNewOpen] = useState(false)
  const [editingStash, setEditingStash] = useState<Stash | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [parking, setParking] = useState(false)
  const [deadlinePicking, setDeadlinePicking] = useState(false)
  const [warnDismissed, setWarnDismissed] = useState<Set<string>>(new Set())
  const [resumeDismissed, setResumeDismissed] = useState<Set<string>>(new Set())

  // Deep link: /dashboard?stash=<id> (used by the extension's "View in Stash").
  const [searchParams, setSearchParams] = useSearchParams()
  const stashParam = searchParams.get('stash')
  useEffect(() => {
    if (stashParam && stashes.some((s) => s.id === stashParam)) {
      setActiveStashId(stashParam)
      // Drop the param so a later manual switch isn't snapped back on re-render.
      setSearchParams({}, { replace: true })
    }
  }, [stashParam, stashes, setActiveStashId, setSearchParams])

  // Auto-select first stash on load
  const firstStashId = visible[0]?.id
  useEffect(() => {
    if (!activeStashId && firstStashId) setActiveStashId(firstStashId)
  }, [activeStashId, firstStashId, setActiveStashId])

  // Inline strips are per-stash; reset them when the active stash changes
  useEffect(() => {
    setParking(false)
    setDeadlinePicking(false)
  }, [activeStash?.id])

  useEffect(() => {
    function handleKeyDown(e: globalThis.KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      } else if ((e.metaKey || e.ctrlKey) && e.key >= '1' && e.key <= '9') {
        e.preventDefault()
        const target = visible[Number(e.key) - 1]
        if (target) setActiveStashId(target.id)
      } else if (e.key === 'Escape') {
        setParking(false)
        setDeadlinePicking(false)
      } else if (e.key === '?' && !inInput) {
        setShortcutsOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [visible, setActiveStashId])

  function handleArchive(stash: Stash) {
    archiveStashMut.mutate(stash.id, {
      onSuccess: () => {
        toast.info(`"${stash.name}" archived`)
        const next = visible.find((s) => s.id !== stash.id)
        if (next) setActiveStashId(next.id)
      },
    })
  }

  // ── warning / welcome-back gating (per active stash) ──
  const inactiveDays = activeStash ? daysSince(activeStash.lastOpenedAt) : 0
  const showWarn =
    activeStash != null &&
    !warnDismissed.has(activeStash.id) &&
    inactiveDays >= WARNING_THRESHOLD_DAYS
  const daysLeft = Math.max(0, AUTO_ARCHIVE_DAYS - inactiveDays)

  const showWelcome =
    activeStash != null &&
    !resumeDismissed.has(activeStash.id) &&
    !parking &&
    (Boolean(activeStash.parkedNote) || inactiveDays >= 1) &&
    (workspace.tabs.length > 0 || workspace.todos.some((t) => !t.isDone))

  const isEmpty =
    workspace.tabs.length === 0 &&
    workspace.todos.length === 0 &&
    !workspace.scratchpad?.content

  function dismissResume(id: string) {
    setResumeDismissed((prev) => new Set(prev).add(id))
  }

  // First-run: an authed user with no stashes is sent to onboarding to build their first.
  if (!stashesLoading && stashes.filter((s) => !s.isArchived).length === 0) {
    return <Navigate to="/onboarding" replace />
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-app">
      <TopNav
        stashes={stashes}
        activeId={activeStash?.id ?? null}
        onSelect={setActiveStashId}
        onNew={() => setNewOpen(true)}
        onSearch={() => setPaletteOpen(true)}
        onSettings={() => activeStash && setEditingStash(activeStash)}
      />

      <main className="relative flex flex-1 flex-col overflow-hidden">
        {activeStash ? (
          <>
            <AmbientBackground stash={activeStash} />
            <div
              className="relative z-[1] flex flex-1 flex-col overflow-hidden"
              style={accentVars(accent)}
            >
              <Headline
                stash={activeStash}
                onShare={() => setShareOpen(true)}
                onPark={() => setParking((p) => !p)}
                onAddDeadline={() => setDeadlinePicking((p) => !p)}
              />

              {deadlinePicking && !activeStash.deadline && (
                <DeadlineStrip
                  onSet={(d) => {
                    workspace.setDeadline(d)
                    setDeadlinePicking(false)
                  }}
                  onCancel={() => setDeadlinePicking(false)}
                />
              )}

              {parking && (
                <ParkStrip
                  onSave={(note) => {
                    workspace.park(note)
                    setParking(false)
                  }}
                  onCancel={() => setParking(false)}
                />
              )}

              {showWelcome && (
                <WelcomeBack
                  stash={activeStash}
                  tabs={workspace.tabs}
                  todos={workspace.todos}
                  onResume={() => {
                    workspace.resume()
                    dismissResume(activeStash.id)
                  }}
                  onDismiss={() => dismissResume(activeStash.id)}
                />
              )}

              <QuickCapture onCapture={workspace.quickCapture} isEmpty={isEmpty} />

              {showWarn && (
                <ArchiveWarning
                  daysLeft={daysLeft}
                  onArchive={() => handleArchive(activeStash)}
                  onDismiss={() =>
                    setWarnDismissed((prev) => new Set(prev).add(activeStash.id))
                  }
                />
              )}

              <DashboardGrid key={activeStash.id} stash={activeStash} workspace={workspace} />
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-t3">No active stashes. Create one to get started.</p>
          </div>
        )}
      </main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <NewStashModal isOpen={newOpen} onClose={() => setNewOpen(false)} />
      <EditStashModal stash={editingStash} onClose={() => setEditingStash(null)} />

      <AnimatePresence>
        {shortcutsOpen && <KeyboardShortcutsModal onClose={() => setShortcutsOpen(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {shareOpen && activeStash && user && (
          <ShareModal
            stash={activeStash}
            share={activeShare}
            onCreateShare={(options) =>
              createShareMut.mutate(
                { stashId: activeStash.id, createdBy: user.id, ...options },
                {
                  onSuccess: () =>
                    toast.success('Share link created', 'Copy the link to share your stash'),
                },
              )
            }
            onRevoke={() =>
              activeShare &&
              revokeShareMut.mutate(
                { shareId: activeShare.id, stashId: activeStash.id },
                { onSuccess: () => toast.info('Share link revoked') },
              )
            }
            onClose={() => setShareOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
