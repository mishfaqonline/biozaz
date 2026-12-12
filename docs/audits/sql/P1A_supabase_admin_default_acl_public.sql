-- P1A: supabase_admin default privileges for future public tables/sequences
-- STATUS: NOT EXECUTED. NEEDS OWNER APPROVAL AND PRIVILEGED EXECUTION PATH.
-- DO NOT RUN VIA CLI ROLE postgres (lacks authority over supabase_admin). 
-- DO NOT EXECUTE ON STAGING/PROD WITHOUT EXPLICIT OWNER APPROVAL.

-- Purpose
-- Revoke default SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER/MAINTAIN on future
-- supabase_admin-owned tables in schema public from anon, authenticated.
-- Revoke default USAGE/SELECT/UPDATE on future supabase_admin-owned sequences in schema public
-- from anon, authenticated.
-- Scope: schema public only; roles anon/authenticated only; future objects only; no existing objects;
-- no functions; no global defaults; no other schemas.

-- PRE-CHECK (read-only)
SELECT pg_get_userbyid(d.defaclrole) AS grantor, d.defaclobjtype,
  CASE WHEN x.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(x.grantee) END AS grantee_name,
  x.privilege_type
FROM pg_default_acl d
CROSS JOIN LATERAL aclexplode(d.defaclacl) x
WHERE d.defaclnamespace='public'::regnamespace
  AND d.defaclobjtype IN ('r','S')
  AND pg_get_userbyid(d.defaclrole) IN ('postgres','supabase_admin')
ORDER BY 1,2,3,4;

-- EXACT SQL (approved shape; execute only via privileged path)
BEGIN;

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
  ON TABLES FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE USAGE, SELECT, UPDATE
  ON SEQUENCES FROM anon, authenticated;

COMMIT;

-- POST-VERIFICATION (read-only) — EXPECT 0 ROWS
SELECT pg_get_userbyid(d.defaclrole) AS grantor, d.defaclobjtype,
  CASE WHEN x.grantee=0 THEN 'PUBLIC' ELSE pg_get_userbyid(x.grantee) END AS grantee_name,
  x.privilege_type
FROM pg_default_acl d
CROSS JOIN LATERAL aclexplode(d.defaclacl) x
WHERE d.defaclnamespace='public'::regnamespace
  AND d.defaclobjtype IN ('r','S')
  AND pg_get_userbyid(d.defaclrole) IN ('postgres','supabase_admin')
  AND x.grantee IN ('anon'::regrole::oid,'authenticated'::regrole::oid)
ORDER BY 1,2,3,4;

-- ROLLBACK (only if explicitly approved)
BEGIN;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
  ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  GRANT USAGE, SELECT, UPDATE
  ON SEQUENCES TO anon, authenticated;
COMMIT;
