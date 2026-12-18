-- ============================================================
-- Stash — Obsidian redesign: new fields for design-driven features
-- Run after 001_initial.sql. Idempotent.
--   • Deadline box / countdown        → stashes.deadline
--   • 📌 Park + Welcome-back banner    → stashes.parked_note / parked_at / parked_tab_ids
--   • Stale-tab dimming + 🧹 sweep     → tabs.opened_at
-- ============================================================

-- Deadline (a target calendar date for the stash)
alter table public.stashes add column if not exists deadline date;

-- Park-a-session: a note for future-you + the tabs that were open at park time
alter table public.stashes add column if not exists parked_note    text;
alter table public.stashes add column if not exists parked_at      timestamptz;
alter table public.stashes add column if not exists parked_tab_ids uuid[];

-- When a tab was last opened — drives "stale" detection (14+ days untouched)
alter table public.tabs add column if not exists opened_at timestamptz;
