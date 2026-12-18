# Stash Design System — "Obsidian"

> "Your work, exactly where you left it."

Stash is a workspace memory app. It saves everything you're working on — tabs, notes, todos, music — into named workspaces called **stashes**, and hands your context back when you return: a welcome-back moment, a parked note from past-you, and one-click session restore.

**Sources:**
- Codebase: `stash/` (mounted via File System Access API — monorepo with `apps/web`, `apps/extension`, `packages/shared`)
- No Figma file was provided

---

## Products

| Client | Description |
|---|---|
| **Web app** | Dark "Obsidian" dashboard — top-nav stash switcher + bento grid (no sidebar) |
| **Chrome extension** | MV3 popup — push open tabs to a stash in one click |

---

## Visual Foundations — "Obsidian" design language

Inspired by James Turrell light art × Swiss editorial. Warm black, luminous accents, typographic watermarks.

### Color
- **Base:** warm obsidian `#0A0908` (umber cast — NOT blue-black). Ramp: `--dark-0` … `--dark-10`
- **Surfaces:** cards `#131211`, elevated `#1C1A18`, modals `#171614` — borderless-feeling, surfaces emerge from depth
- **7 accent colors** (one per stash): Cerulean `#38BDF8` · Jade `#2DD4BF` · Solar `#FCD34D` · Flame `#FB923C` · Orchid `#C084FC` · Blush `#F472B6` · Mint `#6EE7B7`
- **Accent usage:** alpha backgrounds (~9%), border tints (`{accent}40`), and **glow** (`box-shadow: 0 0 8px {glow}`) on active elements
- **Ambient glow:** each stash bleeds its accent color from the top of the viewport via radial-gradient — switching stashes recolors the whole room (700ms ease-out)
- **Light theme "Parchment":** warm paper `#F2EEE4`, deepened accents (`#0369A1` etc). Toggle persists in localStorage (`stash-theme`)

### Typography
- **UI font:** Geist (Google Fonts) — 13px dominant size, weights 400/500/600/700
- **Display font:** **Cormorant Garamond italic** — wordmark, watermarks, modal titles, big numerals. The literary serif against the geometric sans is the brand's signature tension
- **Mono:** Geist Mono — URLs, scratchpad, counters
- **Watermarks:** giant (12–28vw) stash emoji + name in serif italic at 3% opacity behind the dashboard

### Layout
- **No sidebar.** Top nav (48px): serif wordmark · stash pills (color dot + glow when active) · icon actions · avatar
- **Bento grid:** 4 columns — Tabs (wide) + Deadline + Todos (tall right column); bottom row Scratchpad + Music + Golden Links. 10px gaps, 16px card radius
- **Mobile (≤768px):** single-column stack, drawer nav, bottom tab bar

### Motion
- 150ms ease-out hovers · 200ms enter (fadeUp: opacity + y:7→0) · scaleIn 220ms on stash switch
- Login: slow drifting aurora orbs (24–36s loops, blur 90px, reduced-motion gated)
- No bounces, no springs, no decorative loops

### Components in the UI kit
Buttons are bordered alpha-fills (`{accent}50` border + `{accent.bg}` fill + accent text) — never solid fills. Inputs: near-black `#0E0C0B`, border brightens on focus. Custom checkboxes (16px, radius 5, accent glow when checked). Toasts: bottom-right, typed (info/success/warning/error).

---

## UX Patterns (the core loop)

| Pattern | Behavior |
|---|---|
| **Welcome back** | Stash untouched ≥1 day → banner: "You left N tabs and M todos" + **Resume session →** (opens golden links, marks them fresh) |
| **📌 Park** | Headline button → note for future-you, shown in the next welcome-back banner |
| **⚡ Quick capture** | One input under headline. URL → tab · short text → todo · long/multiline → scratchpad |
| **Up next** | First unchecked todo gets accent highlight + label |
| **Stale sweep** | Tabs unopened 14+ days dim with "stale" tag; 🧹 one-click sweep (golden links immune) |
| **Todo links** | URL in todo text becomes a hostname chip ↗ |
| **Keyboard** | ⌘K search · ⌘1–9 stash switch · Esc closes overlays |
| **Auto-archive** | 30 days inactive → archived; warning banner at 23 days |
| **Golden links** | Up to 10 starred tabs per stash, pinned in their own box |

## Screens
Login (animated aurora, Google/Apple/GitHub) → Onboarding (3-step: name/color/icon) → Dashboard → Archive → Profile → overlays: Search, Settings panel (rename/recolor/export .md/archive/delete), Share modal.

---

## Content Fundamentals
- Direct, minimal, no marketing copy in UI. Sentence case buttons ("Create stash", "Resume session →"), UPPERCASE 10px/700 tracking-0.1em box headers
- Friendly placeholders: "Paste a URL and press Enter" · "Leave a note for future you"
- Emoji as *functional* icons only: stash identity (💻📋🐛), box headers, 📌 park, ⚡ capture, 🧹 sweep
- Background saves whisper ("saved", fades); achievements celebrate ("All todos complete! 🎉")

## Iconography
- **Stash identity:** user-chosen emoji (`💻 📋 🐛 🚀 📚 🎨 🔬 💡 📊 🛠️`)
- **UI actions:** inline stroke SVGs (1.6–1.8 stroke, round caps) — search, archive, gear, sun/moon, hamburger
- **Micro-glyphs:** ★ golden · ✕ remove · + new · ↗ external · ⌘ kbd chips

---

## File Index

```
styles.css                  ← entry point (@import only)
tokens/                     ← colors (Obsidian+Parchment), typography, spacing
guidelines/*.card.html      ← specimen cards (Design System tab)
components/core/            ← Button, Input, Badge, StashDot, Avatar (+.d.ts, .prompt.md)
components/layout/          ← Card, DashboardBox
ui_kits/web/index.html      ← FULL interactive prototype (all screens + patterns above)
ui_kits/extension/          ← Chrome extension popup
SKILL.md                    ← agent skill definition
```

Component access: `const { Button } = window.StashDesignSystem_6f87db`

## Known gaps
- `ui_kits/extension` still uses the earlier purple-dark palette — retheme pending
- Geist via Google Fonts CDN (no local font files)
- No logo asset — wordmark is set live in Cormorant Garamond italic
