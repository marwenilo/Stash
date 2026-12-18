-- ============================================================
-- Stash — Security hardening
-- Run after 002. Idempotent (create or replace).
-- Resolves advisor 0011 (function_search_path_mutable): pin an empty
-- search_path on the updated_at trigger function so it can't be hijacked
-- by a mutable search path. now() still resolves via pg_catalog, which is
-- always implicitly searched even with search_path = ''.
-- ============================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
