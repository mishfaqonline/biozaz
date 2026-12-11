-- RLS / access audit (READ-ONLY). DO NOT RUN ON PRODUCTION without owner review.
-- Run in Supabase SQL editor on staging. Uses role switching and transaction rollback.

-- 1) Inspect RLS state
select schemaname, tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('products','clients','warranties','support_tickets','feedback','notifications','notification_settings','admin_audit_logs','auth_rate_limits','auth_audit_logs')
order by tablename;

-- 2) Inspect grants
select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema='public'
  and table_name in ('products','clients','warranties','support_tickets','feedback','notifications','notification_settings','admin_audit_logs','auth_rate_limits','auth_audit_logs')
order by table_name, grantee, privilege_type;

-- 3) Products price column exposure check (anon)
begin;
set local role anon;
-- should fail after price-column migration:
-- select id, client_price from public.products limit 1;
-- should succeed:
select id, name, slug from public.products limit 1;
rollback;

-- 4) Auth limiter/audit tables should be inaccessible to anon/authenticated
begin;
set local role anon;
-- expect permission denied / RLS denial:
-- select * from public.auth_rate_limits limit 1;
-- select * from public.auth_audit_logs limit 1;
rollback;

begin;
set local role authenticated;
-- expect permission denied / RLS denial:
-- select * from public.auth_rate_limits limit 1;
-- select * from public.auth_audit_logs limit 1;
rollback;

-- 5) App tables (adapt IDs/claims to real staging data)
-- NOTE: authenticated role needs request.jwt.claim.* settings for real policy tests.
-- Replace placeholders before running.
-- begin;
-- set local role authenticated;
-- select set_config('request.jwt.claim.sub', '<CLIENT_USER_UUID>', true);
-- select set_config('request.jwt.claim.role', 'authenticated', true);
-- select * from public.clients where id = '<CLIENT_USER_UUID>';
-- select * from public.warranties where client_id = '<CLIENT_USER_UUID>';
-- select * from public.support_tickets where client_id = '<CLIENT_USER_UUID>';
-- select * from public.notifications where user_id = '<CLIENT_USER_UUID>';
-- select * from public.notification_settings where user_id = '<CLIENT_USER_UUID>';
-- -- should return no admin-only rows for other users (policy-dependent)
-- select * from public.admin_audit_logs limit 5;
-- rollback;

-- 6) Function privilege check
select n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) as args,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_exec,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_exec,
       has_function_privilege('service_role', p.oid, 'EXECUTE') as service_role_exec
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('check_and_record_login_attempt','admin_unlock_login');
