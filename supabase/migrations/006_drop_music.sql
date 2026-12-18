-- Phase 6B — Music feature removed from the product.
-- The `music` table is no longer referenced by any client (web/extension/cli).
-- Dropping it (and its RLS policies, which fall with the table). Destructive but
-- the table held 0 rows; approved by the user 2026-06-14.

drop table if exists public.music;
