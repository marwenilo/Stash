import { useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import type { Stash } from '@stash/shared'
import { useTheme, useAccent } from '../../context/ThemeContext'
import { useAuthContext } from '../../context/AuthContext'
import { useMobile } from '../../hooks/useMobile'
import { accentVars } from '../../lib/accent'
import { StashPill } from './StashPill'
import {
  SearchIcon, ArchiveIcon, GearIcon, SunIcon, MoonIcon, MenuIcon,
} from './icons'

export interface TopNavProps {
  stashes: Stash[]
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onSearch: () => void
  onSettings: () => void
}

function NavIconBtn({ children, onClick, title }: { children: ReactNode; onClick: () => void; title: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-transparent text-t3 transition-all duration-150 hover:border-line-hover hover:bg-elevated hover:text-t1"
    >
      {children}
    </button>
  )
}

function avatarInitials(name?: string, email?: string): string {
  const src = name?.trim() || email?.split('@')[0] || 'Stash'
  return src.split(/[\s._-]+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}

/** Pull a string field off Supabase user_metadata, narrowing from unknown (no `any`). */
function metaString(user: { user_metadata?: Record<string, unknown> } | null, key: string): string | undefined {
  const value: unknown = user?.user_metadata?.[key]
  return typeof value === 'string' ? value : undefined
}

export function TopNav({ stashes, activeId, onSelect, onNew, onSearch, onSettings }: TopNavProps) {
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuthContext()
  const mobile = useMobile()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const active = stashes.find((s) => s.id === activeId)
  const activeAccent = useAccent(active?.color ?? 'blue')
  const visible = stashes.filter((s) => !s.isArchived)
  const initials = avatarInitials(metaString(user, 'full_name') ?? metaString(user, 'name'), user?.email)

  return (
    <>
      <nav
        className="flex shrink-0 items-center gap-1.5 border-b border-line bg-nav"
        style={{ height: mobile ? 52 : 48, padding: `0 ${mobile ? 12 : 16}px` }}
      >
        <span className="shrink-0 select-none font-serif text-xl font-medium italic tracking-[-0.01em] text-t1" style={{ marginRight: mobile ? 6 : 10 }}>
          Stash
        </span>
        <div className="mr-1 h-4 w-px shrink-0 bg-line" />

        {/* Desktop pills */}
        {!mobile && (
          <div className="flex flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
            {visible.map((s) => (
              <StashPill key={s.id} stash={s} active={s.id === activeId} onClick={() => onSelect(s.id)} />
            ))}
          </div>
        )}

        {/* Mobile: active stash pill → opens drawer */}
        {mobile && (
          <button
            onClick={() => setDrawerOpen(true)}
            style={accentVars(activeAccent)}
            className="flex flex-1 items-center gap-[7px] overflow-hidden whitespace-nowrap rounded-[9px] border border-[color-mix(in_srgb,var(--acc)_33%,transparent)] bg-[var(--acc-bg)] px-2.5 py-[5px] text-[13px] font-medium text-t1"
          >
            <span className="inline-block h-[7px] w-[7px] shrink-0 rounded-full bg-[var(--acc)] shadow-[0_0_8px_var(--acc-glow)]" />
            <span className="overflow-hidden text-ellipsis">{active?.name ?? 'Select stash'}</span>
            <span className="ml-1 text-[11px] text-t3">▾</span>
          </button>
        )}

        <div className="flex shrink-0 items-center" style={{ gap: mobile ? 4 : 5, marginLeft: mobile ? 4 : 8 }}>
          <NavIconBtn title={theme === 'dark' ? 'Light mode' : 'Dark mode'} onClick={toggleTheme}>
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </NavIconBtn>
          <NavIconBtn title="Search (⌘K)" onClick={onSearch}><SearchIcon /></NavIconBtn>
          {!mobile && <NavIconBtn title="Archive" onClick={() => navigate('/archive')}><ArchiveIcon /></NavIconBtn>}
          {!mobile && <NavIconBtn title="Stash settings" onClick={onSettings}><GearIcon /></NavIconBtn>}
          {mobile && <NavIconBtn title="More" onClick={() => setDrawerOpen(true)}><MenuIcon /></NavIconBtn>}
          {!mobile && (
            <button
              onClick={onNew}
              className="flex items-center gap-1.5 rounded-[9px] border border-line-hover px-3 py-[5px] text-[13px] font-medium text-t3 transition-all duration-150 hover:bg-elevated hover:text-t1"
            >
              <span className="-mt-px text-[15px] leading-none">+</span>
              <span>New stash</span>
            </button>
          )}
          <button
            onClick={() => navigate('/settings')}
            title="Profile & settings"
            className="flex h-[30px] w-[30px] shrink-0 select-none items-center justify-center rounded-full text-[11px] font-bold text-[#0A0908] transition-opacity duration-150 hover:opacity-80"
            style={{ background: 'linear-gradient(135deg,#38BDF8 0%,#C084FC 100%)' }}
          >
            {initials}
          </button>
        </div>
      </nav>

      {drawerOpen && (
        <MobileDrawer
          stashes={visible}
          activeId={activeId}
          onSelect={(id) => { onSelect(id); setDrawerOpen(false) }}
          onClose={() => setDrawerOpen(false)}
          onNew={() => { onNew(); setDrawerOpen(false) }}
          onSettings={() => { onSettings(); setDrawerOpen(false) }}
          onNavigate={(to) => { navigate(to); setDrawerOpen(false) }}
        />
      )}
    </>
  )
}

interface MobileDrawerProps {
  stashes: Stash[]
  activeId: string | null
  onSelect: (id: string) => void
  onClose: () => void
  onNew: () => void
  onSettings: () => void
  onNavigate: (to: string) => void
}

function MobileDrawer({ stashes, activeId, onSelect, onClose, onNew, onSettings, onNavigate }: MobileDrawerProps) {
  const links: Array<[string, () => void]> = [
    ['+ New stash', onNew],
    ['Archive', () => onNavigate('/archive')],
    ['Stash settings', onSettings],
    ['Profile', () => onNavigate('/settings')],
  ]
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[80] animate-[fadeIn_150ms_ease-out] bg-black/60 backdrop-blur-[4px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-0 left-0 top-0 flex w-[280px] animate-[slideInL_200ms_ease-out] flex-col border-r border-line-hover bg-panel"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <span className="font-serif text-xl italic text-t1">Stash</span>
          <button onClick={onClose} className="p-1 text-lg text-t3">✕</button>
        </div>
        <div className="flex-1 overflow-auto px-2 py-3">
          <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.1em] text-t3">Stashes</p>
          {stashes.map((s) => (
            <DrawerStash key={s.id} stash={s} active={s.id === activeId} onClick={() => onSelect(s.id)} />
          ))}
        </div>
        <div className="flex flex-col gap-1 border-t border-line px-2 py-3">
          {links.map(([label, fn]) => (
            <button
              key={label}
              onClick={fn}
              className="w-full rounded-[9px] px-3 py-[9px] text-left text-[13px] font-medium text-t2 transition-colors hover:bg-elevated"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function DrawerStash({ stash, active, onClick }: { stash: Stash; active: boolean; onClick: () => void }) {
  const accent = useAccent(stash.color)
  return (
    <button
      onClick={onClick}
      style={accentVars(accent)}
      className={`mb-0.5 flex w-full items-center gap-[9px] rounded-[9px] px-3 py-[9px] text-[13px] transition-colors ${
        active ? 'bg-[var(--acc-bg)] font-medium text-t1' : 'font-normal text-t2 hover:bg-elevated'
      }`}
    >
      <span className={`h-[7px] w-[7px] shrink-0 rounded-full bg-[var(--acc)] ${active ? 'shadow-[0_0_6px_var(--acc-glow)]' : ''}`} />
      {stash.name}
    </button>
  )
}
