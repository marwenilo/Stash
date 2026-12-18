-- ============================================================
-- Stash — Token-scoped public read for shared stashes
-- Run after 003. Idempotent (create or replace).
--
-- A SECURITY DEFINER function is used instead of a blanket public-read RLS
-- policy on stashes/tabs/todos so that:
--   1. Only the stash for the *exact* token is returned (anon cannot enumerate
--      every shared stash, which a `using (exists shared_stashes…)` policy
--      would allow).
--   2. The password is validated server-side and never leaves the database.
--   3. Expiry is enforced server-side.
--
-- The function runs as its owner and bypasses RLS; execute is granted to anon
-- (the logged-out /shared/:token visitor) and authenticated users.
-- ============================================================

create or replace function public.get_shared_stash(p_token text, p_password text default null)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_share public.shared_stashes;
  v_stash public.stashes;
begin
  select * into v_share from public.shared_stashes where token = p_token;

  -- Unknown token or expired link → "not found".
  if not found
     or (v_share.expires_at is not null and v_share.expires_at <= now()) then
    return json_build_object(
      'found', false, 'requiresPassword', false, 'unlocked', false,
      'share', null, 'stash', null, 'tabs', '[]'::json, 'todos', '[]'::json
    );
  end if;

  -- Password-gated and not (correctly) provided → reveal nothing but the gate.
  if v_share.password is not null and (p_password is distinct from v_share.password) then
    return json_build_object(
      'found', true, 'requiresPassword', true, 'unlocked', false,
      'share', null, 'stash', null, 'tabs', '[]'::json, 'todos', '[]'::json
    );
  end if;

  select * into v_stash from public.stashes where id = v_share.stash_id;
  if not found then
    return json_build_object(
      'found', false, 'requiresPassword', false, 'unlocked', false,
      'share', null, 'stash', null, 'tabs', '[]'::json, 'todos', '[]'::json
    );
  end if;

  return json_build_object(
    'found', true,
    'requiresPassword', v_share.password is not null,
    'unlocked', true,
    'share', json_build_object(
      'id', v_share.id,
      'stashId', v_share.stash_id,
      'token', v_share.token,
      'type', v_share.type,
      'permission', v_share.permission,
      'expiresAt', v_share.expires_at
    ),
    'stash', json_build_object(
      'id', v_stash.id,
      'name', v_stash.name,
      'description', v_stash.description,
      'color', v_stash.color,
      'icon', v_stash.icon
    ),
    'tabs', coalesce((
      select json_agg(json_build_object(
        'id', t.id, 'url', t.url, 'title', t.title,
        'favicon', t.favicon, 'isGolden', t.is_golden
      ) order by t.added_at)
      from public.tabs t where t.stash_id = v_stash.id
    ), '[]'::json),
    'todos', coalesce((
      select json_agg(json_build_object(
        'id', td.id, 'text', td.text, 'isDone', td.is_done
      ) order by td."order")
      from public.todos td where td.stash_id = v_stash.id
    ), '[]'::json)
  );
end;
$$;

revoke all on function public.get_shared_stash(text, text) from public;
grant execute on function public.get_shared_stash(text, text) to anon, authenticated;
