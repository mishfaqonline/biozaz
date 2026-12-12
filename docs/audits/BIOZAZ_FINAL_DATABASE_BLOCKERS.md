# BIOZAZ Final Database Blockers (Read-Only)

- **Date:** 2026-12-12
- **Production project:** `biozaz-db` (`hbtntnyxjdeddcdcoifj`, ap-northeast-1, ACTIVE_HEALTHY) — identity verified earlier by read-only CLI.
- **No SQL executed in this run.** No migrations applied/rolled back.

## Status Matrix

| Item | Status | Evidence / Notes |
|---|---|---|
| `docs/migrations/2026-12-11-auth-rate-limits.sql` | Reported executed+verified on prod (prior run) | Not re-executed. Re-verify only with read-only checks if needed. |
| `docs/migrations/2026-12-11-auth-audit-logs.sql` | Reported executed+verified on prod (prior run) | Not re-executed. |
| Approved `public.products` privilege-correction transaction | Reported executed+verified on prod (prior run) | Preserved 13 public columns; `client_price` not selectable by anon/authenticated. |
| `docs/migrations/2026-11-29-restrict-product-price-column.sql` | **NOT EXECUTED** (blocked by premise mismatch) | Do not execute. Original premise conflicted with live state; approved products correction used instead. |
| `docs/migrations/2026-11-28-add-enquiries.sql` | Reported executed historically; not independently re-verified this run | Read-only verification needed. |
| `docs/migrations/2026-11-29-harden-storage-policies.sql` | Reported executed historically; not independently re-verified this run | Read-only verification needed. |
| P1A `supabase_admin` default ACLs (public tables+sequences) | **BLOCKED (privilege)** | CLI role `postgres` is not member of `supabase_admin`; cannot ALTER DEFAULT PRIVILEGES for `supabase_admin`. No SQL executed. |
| P2/P3/P4 hardening (clients/feedback/notifications/notification_settings/support_tickets/warranties/sequences/functions) | **APPROVAL REQUIRED / PREPARE ONLY** | Broad grants/RLS/EXECUTE gaps reported previously; needs per-object review, approved SQL, rollback, verification. |

## P1A — Exact Approved SQL (NOT EXECUTED)

```sql
BEGIN;

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
  ON TABLES FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
  REVOKE USAGE, SELECT, UPDATE
  ON SEQUENCES FROM anon, authenticated;

COMMIT;
```

Scope: future `supabase_admin`-owned tables/sequences in `public` only. No existing objects, no RLS, no functions, no global defaults, no other schemas/roles.

## P1A Post-Verification (read-only)
```sql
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
```
Expected: 0 rows.

## Required Privileged Execution Path
- Supabase Dashboard SQL Editor or Supabase Support-assisted execution using a role with authority over `supabase_admin` default privileges (not available via current CLI role). Do not bypass with partial postgres-only execution.

## Per-Object Remediation Rule
For any future SQL: include exact object, current evidence, risk, SQL location, expected effect, app impact, rollback, verification query, owner approval. No blanket revokes.