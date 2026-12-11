-- Rollback for docs/migrations/2026-12-11-auth-rate-limits.sql
-- STATUS: PREPARED - NOT EXECUTED. Review before use.
-- This removes rate-limit storage/functions. Login will fall back to in-memory limiter behavior in app code.

revoke all on function public.check_and_record_login_attempt(text, text, integer, integer, boolean) from service_role;
revoke all on function public.admin_unlock_login(text) from service_role;
drop function if exists public.admin_unlock_login(text);
drop function if exists public.check_and_record_login_attempt(text, text, integer, integer, boolean);
drop table if exists public.auth_rate_limits;
