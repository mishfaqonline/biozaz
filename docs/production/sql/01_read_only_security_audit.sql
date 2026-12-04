-- 01_read_only_security_audit.sql
-- Biozaz / Supabase production security audit (READ-ONLY)
-- -------------------------------------------------------
-- PURPOSE:
--   Inspect database metadata for security-relevant schema, RLS, policies,
--   grants, and migration-signature objects. This script contains SELECT
--   statements only. It does NOT modify schema, data, policies, grants,
--   storage objects, or settings.
--
-- HOW TO RUN:
--   1) Open Supabase Dashboard -> SQL Editor.
--   2) Paste this entire script.
--   3) Run it. Review each result set.
--   4) Export/save results for owner review (do not include secrets).
--
-- LIMITATIONS / NOTES:
--   - Repository evidence is NOT proof of live production state. This script is
--     for owner-run live verification.
--   - Catalog names used here (pg_class, pg_namespace, pg_attribute,
--     pg_constraint, pg_policy/pg_policies, pg_proc, information_schema.*,
--     storage.buckets) are standard/common in Supabase PostgreSQL, but access
--     can vary by SQL Editor role and Supabase version.
--   - If a storage metadata query fails with permission denied, record it as
--     NOT VERIFIED (dashboard check required). Do not use service-role keys in
--     client-side tools.
--   - "Expected secure result" is documented in:
--       docs/production/STAGE_4.1_AUDIT_PACKAGE_REPORT.md
--       docs/production/STAGE_4_OWNER_CHECKLIST.md

-- A) Execution context (safe)
select current_database() as database_name, current_user as db_user, version() as postgres_version;

-- B) Table existence + RLS enabled status (public + storage metadata targets)
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where c.relkind = 'r'
  and (
    (n.nspname = 'public' and c.relname in (
      'products','clients','warranties','support_tickets','feedback',
      'notifications','notification_settings','enquiries','admin_audit_logs'
    ))
    or (n.nspname = 'storage' and c.relname in ('buckets','objects'))
  )
order by n.nspname, c.relname;

-- C) Column definitions / nullability for key tables
select
  table_schema,
  table_name,
  column_name,
  data_type,
  is_nullable,
  column_default
from information_schema.columns
where (table_schema = 'public' and table_name in (
    'products','clients','warranties','support_tickets','feedback',
    'notifications','notification_settings','enquiries','admin_audit_logs'
  ))
   or (table_schema = 'storage' and table_name in ('buckets','objects'))
order by table_schema, table_name, ordinal_position;

-- C1) Focus: products.client_price exists?
select table_schema, table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema='public' and table_name='products' and column_name='client_price';

-- C2) Focus: admin_audit_logs.admin_id nullability/default
select table_schema, table_name, column_name, is_nullable, column_default
from information_schema.columns
where table_schema='public' and table_name='admin_audit_logs' and column_name='admin_id';

-- D) Foreign keys / constraints (includes admin_audit_logs conflict evidence)
select
  n.nspname as schema_name,
  c.relname as table_name,
  con.conname as constraint_name,
  con.contype as constraint_type, -- f=foreign key, p=primary, c=check, u=unique
  pg_get_constraintdef(con.oid) as definition,
  case con.confdeltype
    when 'a' then 'NO ACTION'
    when 'r' then 'RESTRICT'
    when 'c' then 'CASCADE'
    when 'n' then 'SET NULL'
    when 'd' then 'SET DEFAULT'
    else con.confdeltype::text
  end as fk_on_delete,
  case con.confupdtype
    when 'a' then 'NO ACTION'
    when 'r' then 'RESTRICT'
    when 'c' then 'CASCADE'
    when 'n' then 'SET NULL'
    when 'd' then 'SET DEFAULT'
    else con.confupdtype::text
  end as fk_on_update
from pg_constraint con
join pg_class c on c.oid = con.conrelid
join pg_namespace n on n.oid = c.relnamespace
where n.nspname='public'
  and c.relname in (
    'products','clients','warranties','support_tickets','feedback',
    'notifications','notification_settings','enquiries','admin_audit_logs'
  )
order by c.relname, con.contype, con.conname;

-- D1) Direct evidence: admin_audit_logs foreign key behavior
select
  c.relname as table_name,
  con.conname as constraint_name,
  pg_get_constraintdef(con.oid) as definition
from pg_constraint con
join pg_class c on c.oid = con.conrelid
join pg_namespace n on n.oid = c.relnamespace
where n.nspname='public' and c.relname='admin_audit_logs' and con.contype='f'
order by con.conname;

-- E) Table-level grants (anon/authenticated should be minimal)
select
  table_schema,
  table_name,
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema='public'
  and table_name in (
    'products','clients','warranties','support_tickets','feedback',
    'notifications','notification_settings','enquiries','admin_audit_logs'
  )
  and grantee in ('anon','authenticated','service_role')
order by table_name, grantee, privilege_type;

-- F) Column-level privileges (critical for products.client_price)
select
  table_schema,
  table_name,
  column_name,
  grantee,
  privilege_type
from information_schema.role_column_grants
where table_schema='public'
  and table_name = 'products'
  and grantee in ('anon','authenticated','service_role')
order by ordinal_position, grantee, privilege_type;

-- F1) Focus: does anon/authenticated have SELECT on client_price?
select
  table_schema,
  table_name,
  column_name,
  grantee,
  privilege_type
from information_schema.role_column_grants
where table_schema='public'
  and table_name='products'
  and column_name='client_price'
  and grantee in ('anon','authenticated','service_role')
order by grantee, privilege_type;

-- G) RLS policies for target public tables
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check as with_check_expression
from pg_policies
where schemaname='public'
  and tablename in (
    'products','clients','warranties','support_tickets','feedback',
    'notifications','notification_settings','enquiries','admin_audit_logs'
  )
order by tablename, policyname;

-- H) Storage policies (storage.objects) - relevant to image upload hardening
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check as with_check_expression
from pg_policies
where schemaname='storage' and tablename='objects'
order by policyname;

-- I) is_admin() function evidence (used by storage hardening migration)
select
  n.nspname as schema_name,
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  p.prosecdef as security_definer,
  pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname='public' and p.proname='is_admin';

-- I1) Function privileges for is_admin()
select
  routine_schema,
  routine_name,
  grantee,
  privilege_type
from information_schema.routine_privileges
where routine_schema='public' and routine_name='is_admin'
order by grantee, privilege_type;

-- J) Storage bucket metadata (read-only). May fail if role lacks access.
-- If permission denied, mark NOT VERIFIED and check Storage dashboard.
select id, name, public, file_size_limit, allowed_mime_types, created_at, updated_at
from storage.buckets
where id in ('product-images','client-photos')
order by id;

-- K) Public-table privilege summary (quick review)
select
  table_name,
  grantee,
  string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema='public'
  and table_name in (
    'products','clients','warranties','support_tickets','feedback',
    'notifications','notification_settings','enquiries','admin_audit_logs'
  )
  and grantee in ('anon','authenticated','service_role')
group by table_name, grantee
order by table_name, grantee;

-- L) Policy count summary (quick review)
select schemaname, tablename, count(*) as policy_count
from pg_policies
where (schemaname='public' and tablename in (
    'products','clients','warranties','support_tickets','feedback',
    'notifications','notification_settings','enquiries','admin_audit_logs'
  ))
   or (schemaname='storage' and tablename='objects')
group by schemaname, tablename
order by schemaname, tablename;

-- END (READ-ONLY). No INSERT/UPDATE/DELETE/DDL/TRUNCATE statements included.
