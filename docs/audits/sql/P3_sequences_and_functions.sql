-- P3: Sequence/function privilege hardening
-- STATUS: NOT EXECUTED. NEEDS OWNER APPROVAL. READ-ONLY PRE-CHECK REQUIRED FIRST.

-- Purpose
-- Reduce unnecessary sequence/function EXECUTE/USAGE privileges for anon/authenticated/public.
-- Evidence (prior audit): `set_updated_at` had broad EXECUTE; sequence defaults may be broad.

-- PRE-CHECK (read-only)
SELECT grantee, table_schema, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public' AND table_name IN (
  SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema='public'
) AND grantee IN ('anon','authenticated','PUBLIC','service_role')
ORDER BY table_name, grantee, privilege_type;

SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args,
       has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') AS authenticated_execute,
       has_function_privilege('PUBLIC', p.oid, 'EXECUTE') AS public_execute
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public'
ORDER BY p.proname;

-- PROPOSED SQL (owner approval required; tailor after pre-check)
-- BEGIN;
-- -- Trigger function should not be directly executable by app roles.
-- REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
-- -- Sequences: revoke direct usage from anon/authenticated unless direct client inserts are required.
-- -- REVOKE USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
-- COMMIT;

-- POST-VERIFICATION (read-only)
SELECT has_function_privilege('anon', 'public.set_updated_at()', 'EXECUTE') AS anon_execute,
       has_function_privilege('authenticated', 'public.set_updated_at()', 'EXECUTE') AS authenticated_execute,
       has_function_privilege('PUBLIC', 'public.set_updated_at()', 'EXECUTE') AS public_execute;

-- ROLLBACK (only if needed; restore exact prior grants)
-- BEGIN;
-- GRANT EXECUTE ON FUNCTION public.set_updated_at() TO PUBLIC;
-- COMMIT;

-- OWNER QUESTIONS
-- 1. Confirm no client-side direct inserts rely on sequence USAGE for anon/authenticated.
-- 2. Confirm set_updated_at is trigger-only and not called by RPC from client roles.