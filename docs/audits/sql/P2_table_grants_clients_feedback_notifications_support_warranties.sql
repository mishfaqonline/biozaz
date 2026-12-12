-- P2: Direct table privilege hardening (clients, feedback, notifications, notification_settings, support_tickets, warranties)
-- STATUS: NOT EXECUTED. NEEDS OWNER APPROVAL. READ-ONLY PRE-CHECK REQUIRED FIRST.
-- DO NOT APPLY BLANKETLY. Verify pre-check results and app impact before any revoke.

-- Purpose
-- Remove unnecessary direct table privileges from anon/authenticated for tables accessed only via server-side
-- service-role API routes. Evidence: no browser Supabase table access found in src (app uses /api routes).

-- PRE-CHECK (read-only)
SELECT grantee, table_schema, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('clients','feedback','notifications','notification_settings','support_tickets','warranties')
  AND grantee IN ('anon','authenticated','service_role')
ORDER BY table_name, grantee, privilege_type;

SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname='public'
  AND tablename IN ('clients','feedback','notifications','notification_settings','support_tickets','warranties');

SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname='public'
  AND tablename IN ('clients','feedback','notifications','notification_settings','support_tickets','warranties')
ORDER BY tablename, policyname;

-- PROPOSED SQL (ONLY after pre-check confirms grants are unnecessary; owner approval required)
-- BEGIN;
-- REVOKE ALL PRIVILEGES ON TABLE public.clients FROM anon, authenticated;
-- REVOKE ALL PRIVILEGES ON TABLE public.feedback FROM anon, authenticated;
-- REVOKE ALL PRIVILEGES ON TABLE public.notifications FROM anon, authenticated;
-- REVOKE ALL PRIVILEGES ON TABLE public.notification_settings FROM anon, authenticated;
-- REVOKE ALL PRIVILEGES ON TABLE public.support_tickets FROM anon, authenticated;
-- REVOKE ALL PRIVILEGES ON TABLE public.warranties FROM anon, authenticated;
-- -- Keep service_role/postgres as required by Supabase platform; do not revoke service_role.
-- COMMIT;

-- POST-VERIFICATION (read-only) — expect 0 rows for anon/authenticated
SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema='public'
  AND table_name IN ('clients','feedback','notifications','notification_settings','support_tickets','warranties')
  AND grantee IN ('anon','authenticated')
ORDER BY table_name, grantee, privilege_type;

-- ROLLBACK (example; tailor to actual pre-check grants before execution)
-- BEGIN;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.clients TO authenticated; -- only if pre-check showed this was required
-- ... (restore exact privileges observed in pre-check)
-- COMMIT;

-- OWNER QUESTIONS (do not guess)
-- 1. Are any client-side direct Supabase table reads/writes intended for these tables (outside /api routes)?
-- 2. Should anon/authenticated retain any RLS-mediated table privileges for future client SDK use?
-- 3. Confirm service-role-only access model for all listed tables before revoke.