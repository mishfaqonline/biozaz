-- STATUS: PREPARED - NOT EXECUTED. Requires owner approval before running on staging/production.
-- Login/auth rate-limiting shared storage (Supabase/Postgres).
-- No destructive statements. Safe to review before execution.

create table if not exists public.auth_rate_limits (
  id bigserial primary key,
  scope text not null,
  key_hash text not null,
  window_start timestamptz not null default now(),
  attempt_count integer not null default 0,
  blocked_until timestamptz,
  updated_at timestamptz not null default now(),
  constraint auth_rate_limits_scope_key_hash_unique unique (scope, key_hash)
);

create index if not exists auth_rate_limits_blocked_until_idx
  on public.auth_rate_limits (blocked_until);
create index if not exists auth_rate_limits_updated_at_idx
  on public.auth_rate_limits (updated_at);

alter table public.auth_rate_limits enable row level security;
revoke all on public.auth_rate_limits from public, anon, authenticated;

-- Atomic upsert/counter for rate limiting. Service-role only.
create or replace function public.check_and_record_login_attempt(
  p_scope text,
  p_key_hash text,
  p_window_seconds integer,
  p_block_seconds integer default 0,
  p_increment boolean default true
)
returns table(attempt_count integer, blocked_until timestamptz, window_start timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_row public.auth_rate_limits%rowtype;
  v_window_start timestamptz;
  v_count integer;
  v_blocked_until timestamptz;
begin
  if p_scope is null or length(trim(p_scope)) = 0 then
    raise exception 'scope_required';
  end if;
  if p_key_hash is null or length(trim(p_key_hash)) = 0 then
    raise exception 'key_hash_required';
  end if;
  if p_window_seconds is null or p_window_seconds <= 0 then
    raise exception 'window_seconds_invalid';
  end if;

  insert into public.auth_rate_limits (scope, key_hash, window_start, attempt_count, blocked_until, updated_at)
  values (p_scope, p_key_hash, v_now, 0, null, v_now)
  on conflict (scope, key_hash) do nothing;

  select * into v_row
  from public.auth_rate_limits
  where scope = p_scope and key_hash = p_key_hash
  for update;

  v_window_start := v_row.window_start;
  v_count := v_row.attempt_count;
  v_blocked_until := v_row.blocked_until;

  -- Expired block can be cleared; window reset handled below.
  if v_blocked_until is not null and v_blocked_until <= v_now then
    v_blocked_until := null;
  end if;

  if v_window_start is null or v_window_start <= (v_now - make_interval(secs => p_window_seconds)) then
    v_window_start := v_now;
    v_count := 0;
    -- Keep active block_until as-is; expired block already cleared.
  end if;

  if p_increment then
    v_count := coalesce(v_count, 0) + 1;
  end if;

  if p_block_seconds > 0 and (v_blocked_until is null or v_blocked_until <= v_now) then
    v_blocked_until := v_now + make_interval(secs => p_block_seconds);
  end if;

  update public.auth_rate_limits
  set window_start = v_window_start,
      attempt_count = v_count,
      blocked_until = v_blocked_until,
      updated_at = v_now
  where scope = p_scope and key_hash = p_key_hash;

  return query select v_count, v_blocked_until, v_window_start;
end;
$$;

revoke all on function public.check_and_record_login_attempt(text, text, integer, integer, boolean) from public, anon, authenticated;
grant execute on function public.check_and_record_login_attempt(text, text, integer, integer, boolean) to service_role;

-- Admin unlock helper (service-role only). Use by hashed key.
create or replace function public.admin_unlock_login(p_key_hash text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if p_key_hash is null or length(trim(p_key_hash)) = 0 then
    raise exception 'key_hash_required';
  end if;

  with updated as (
    update public.auth_rate_limits
    set attempt_count = 0,
        blocked_until = null,
        window_start = now(),
        updated_at = now()
    where key_hash = p_key_hash
    returning 1
  )
  select count(*)::integer into v_count from updated;

  return coalesce(v_count, 0);
end;
$$;

revoke all on function public.admin_unlock_login(text) from public, anon, authenticated;
grant execute on function public.admin_unlock_login(text) to service_role;
