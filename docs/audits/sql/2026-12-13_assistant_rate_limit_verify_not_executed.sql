-- NOT EXECUTED. VERIFICATION / DEPENDENCY CHECK ONLY.
-- Purpose: confirm assistant chat rate-limit/daily-cap dependency exists.
-- Assistant uses existing public.auth_rate_limits table + public.check_and_record_login_attempt RPC
-- (created by docs/migrations/2026-12-11-auth-rate-limits.sql).
-- No new table/function is required.

-- PRE-CHECK (read-only)
select to_regclass('public.auth_rate_limits') as auth_rate_limits_table;
select proname
from pg_proc
join pg_namespace n on n.oid = pg_proc.pronamespace
where n.nspname = 'public'
  and proname in ('check_and_record_login_attempt', 'admin_unlock_login')
order by proname;

-- POST-CHECK (after applying 2026-12-11-auth-rate-limits.sql if missing)
-- Expect: auth_rate_limits_table = public.auth_rate_limits
-- Expect: both function names returned.

-- ROLLBACK
-- No rollback needed (read-only checks). If migration 2026-12-11-auth-rate-limits.sql was applied
-- and must be rolled back, use its reviewed rollback procedure (owner-approved only).
