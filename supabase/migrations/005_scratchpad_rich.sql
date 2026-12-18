-- Phase 6A — Rich Notes (Confluence-style TipTap editor)
-- Adds a ProseMirror/TipTap JSON document column to scratchpads. The existing
-- `content` text column is kept as a flattened plaintext mirror (search / export
-- / CLI). Additive + nullable: legacy rows keep their plaintext and are migrated
-- lazily by the editor (plainTextToDoc) on first open, persisting JSON on save.

alter table public.scratchpads
  add column if not exists content_json jsonb;

comment on column public.scratchpads.content_json is
  'Rich ProseMirror/TipTap document (source of truth for the note editor). NULL on legacy rows migrated lazily from content.';
