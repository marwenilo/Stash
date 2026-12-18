# Stash

**Your work, exactly where you left it.**

Stash is a workspace-memory app — tabs, notes, todos, music, and people, saved into
named workspaces ("stashes") and instantly restorable. One Supabase backend, three
clients:

| Client | What it's for | Stack |
|---|---|---|
| **Web app** (`apps/web`) | The full product — dashboard, all boxes, sharing, archive, settings | React 19 · Vite · Tailwind v4 |
| **Chrome extension** (`apps/extension`) | One-click push of open tabs into a stash; restore them later | MV3 · React popup |
| **CLI** (`apps/cli`) | Drive your stashes from the terminal | Node · commander · tsup |

> Design is the source of truth — the "Obsidian" design system lives in `design-system/`.

---

## Tech stack

- **React 19** + **TypeScript** (strict, no `any`)
- **Tailwind v4** (CSS-first `@theme`, no config file)
- **Motion** (`motion/react`) for animation
- **TanStack React Query v5** for server state · **Context** for UI state only
- **React Router v7**
- **Supabase** (Postgres + Auth + RLS + Google OAuth)
- **Vite** build · **pnpm** workspaces

---

## Monorepo layout

```
stash/
├── apps/
│   ├── web/         # React web app (the main product)
│   ├── extension/   # Chrome MV3 extension
│   └── cli/         # `stash` command-line client
├── packages/
│   └── shared/      # shared types + constants (@stash/shared)
└── supabase/
    └── migrations/  # 001–004 — schema, RLS, hardening, shared-stash RPC
```

---

## Prerequisites

- **Node ≥ 20** (developed on 22)
- **pnpm** (`npm i -g pnpm`)
- A **Supabase** project

## Setup

```bash
pnpm install
```

### 1. Database

Apply the migrations in `supabase/migrations/` **in order** (001 → 004) via the
Supabase SQL Editor (or the Supabase MCP / CLI). They are idempotent and create
all tables with **RLS enabled**, plus the token-scoped `get_shared_stash` RPC.

### 2. Auth

In the Supabase dashboard:
- **Authentication → Providers → Google** — add a Google OAuth client ID/secret.
  In Google Cloud Console, the authorized redirect URI must be
  `https://<project-ref>.supabase.co/auth/v1/callback`.
- **Authentication → URL Configuration** — Site URL `http://localhost:5173`,
  redirect `http://localhost:5173/**`.

### 3. Environment variables

```bash
# apps/web/.env.local
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-key>

# apps/extension/.env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-key>
VITE_WEB_APP_URL=http://localhost:5173

# apps/cli/.env (read by `pnpm --filter @repo/cli dev`)
STASH_SUPABASE_URL=https://<project-ref>.supabase.co
STASH_SUPABASE_ANON_KEY=<publishable-key>
STASH_WEB_APP_URL=http://localhost:5173
```

A built `stash` binary reads the same `STASH_*` variables from the environment.
Only `STASH_WEB_APP_URL` has a default (`http://localhost:5173`).

> Use the **publishable / anon** key in clients — never the `service_role` or
> secret key. RLS gates the anon key; the admin keys bypass it.

---

## Running

### Web app
```bash
pnpm web            # vite dev server → http://localhost:5173
```

### Chrome extension
```bash
pnpm extension      # vite build --watch → apps/extension/dist
```
Then load the unpacked extension: `chrome://extensions` → enable **Developer mode**
→ **Load unpacked** → select `apps/extension/dist`.

**Auth:** the extension reuses your web-app session. Sign in on the web app, then
(re)load `http://localhost:5173` once so the content-script bridge hands the session
to the extension — the popup will show you signed in.

### CLI
```bash
pnpm --filter @repo/cli build      # → apps/cli/dist/index.js (bin: stash)
node apps/cli/dist/index.js --help # or `npm link` / `pnpm --filter @repo/cli dev -- <cmd>`
```

Authenticate by visiting `http://localhost:5173/cli-auth` in your browser, copying
the code, and running `stash login`.

```
stash login                      # paste the code from /cli-auth
stash whoami
stash list [--all]               # alias: ls
stash open <stash> [--print]     # open saved tabs in your browser
stash add  <stash> <url> [--title "…"]
stash todo <stash> <text…>
stash note <stash> <text…>       # append a line to the scratchpad
stash logout
```

`<stash>` resolves by id, exact name, or a unique name substring.

---

## Build & checks

```bash
pnpm typecheck       # tsc --noEmit across all packages
pnpm build           # build shared, then all apps in parallel
pnpm build:web
pnpm build:extension
pnpm --filter @repo/cli build
```

---

## Conventions

Highlights of the engineering rules:
no `any`; no `useEffect` for data fetching (React Query only); server data never
in Context; shared types live in `@stash/shared`; Tailwind utilities only (the one
sanctioned inline-style use is the per-stash accent CSS-var bridge).
