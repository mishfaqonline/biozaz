# STAGE_4.1_AUDIT_PACKAGE_REPORT

Date: 2026-05-15
Scope: Read-only Supabase database security audit preparation (repo inspection + SQL/checklist package). No app code changes. No SQL executed. No Supabase/Vercel changes.

## Files reviewed (evidence)
- `docs/supabase_setup.sql`
- `docs/migrations/2026-11-28-add-enquiries.sql`
- `docs/migrations/2026-11-29-harden-storage-policies.sql`
- `docs/migrations/2026-11-29-restrict-product-price-column.sql`
- `docs/production/BASELINE_REPORT.md`
- `docs/production/STAGE_4_VERIFICATION_REPORT.md`
- Code references for context (read-only): `src/app/api/products/route.js`, `src/app/api/products/price/route.js`, `src/middleware.js`, `src/lib/productFields.js`

## SQL/scripts prepared
- `docs/production/sql/01_read_only_security_audit.sql` (SELECT-only)
- `docs/production/STAGE_4_OWNER_CHECKLIST.md`
- This report: `docs/production/STAGE_4.1_AUDIT_PACKAGE_REPORT.md`

## Queries prepared and purpose
The SQL script includes read-only checks for:
1. **Context:** current DB/user/version.
2. **Table/RLS inventory:** existence and `relrowsecurity`/`relforcerowsecurity` for target public tables and storage metadata tables.
3. **Column inventory/nullability:** all columns for target tables; focused checks for `products.client_price` and `admin_audit_logs.admin_id`.
4. **Constraints/FKs:** PK/FK/check/unique constraints; focused FK evidence for `admin_audit_logs` ON DELETE behavior.
5. **Table grants:** anon/authenticated/service_role privileges on target public tables.
6. **Column grants:** product column privileges (critical for `client_price`).
7. **RLS policies:** `pg_policies` for public target tables and `storage.objects`.
8. **Function evidence:** `public.is_admin()` definition/security-definer and execute privileges.
9. **Storage bucket metadata:** bucket visibility/limits for `product-images` and `client-photos` (may require dashboard if permissions denied).
10. **Summaries:** privilege and policy counts.

## Expected secure results (owner-verified)
| Check | Expected secure result | Repo evidence / risk |
|---|---|---|
| `products.client_price` column privilege | anon/authenticated have NO SELECT on `client_price`; only approved public columns selectable | Migration exists but is marked PREPARED NOT EXECUTED (`2026-11-29-restrict-product-price-column.sql`). **ISSUE FOUND (potential live exposure) / NOT VERIFIED live**. |
| `products` public reads | Public catalog reads work without price | App uses `PUBLIC_PRODUCT_COLUMNS` and protected `/api/products/price`. |
| `enquiries` | RLS enabled; no anon/authenticated grants; no client policies | Migration defines RLS+revoke. Live NOT VERIFIED. |
| `admin_audit_logs` | RLS enabled; no anon/authenticated grants | Setup SQL revokes grants and enables RLS. Live NOT VERIFIED. |
| `clients/warranties/support_tickets/feedback/notifications/notification_settings` | RLS enabled; own-row policies only; no broad anon write/read | Setup SQL defines policies. Live NOT VERIFIED. |
| `storage.objects` policies | Client photos owner-path only; product image writes admin-only | Hardening migration exists and is marked approved/executed in comment; live NOT VERIFIED. |
| `is_admin()` | exists, SECURITY DEFINER, limited execute grants | Hardening migration defines/revokes/grants. Live NOT VERIFIED. |
| `admin_audit_logs.admin_id` | No nullability/FK contradiction | Repo schema shows `admin_id uuid not null ... on delete set null` (**ISSUE FOUND**). |

## Product price security (priority)
- **Risk:** If live DB still grants broad SELECT on `public.products`, anon PostgREST can read `client_price` directly (`/rest/v1/products?select=id,client_price`), bypassing app UI.
- **Current app mitigation:** public product API selects explicit safe columns (`PUBLIC_PRODUCT_COLUMNS`); `/api/products/price` requires auth and existing client profile + rate limiting. This reduces app exposure but does **not** prove DB-level safety.
- **Required verification:** run Section F/F1/E queries in `01_read_only_security_audit.sql` and perform owner REST check listed in migration comment (read-only). Mark VERIFIED only with live evidence.
- **Safe owner-approved remediation plan (NOT executed):** during approved window, backup/confirm rollback, run reviewed `docs/migrations/2026-11-29-restrict-product-price-column.sql`, then re-run read-only checks and REST checks. No agent execution.

## admin_audit_logs FK/nullability conflict
- **Conflict:** `admin_id` is `NOT NULL` but FK is `ON DELETE SET NULL` (repo `docs/supabase_setup.sql`). Deleting referenced auth user would conflict with SET NULL.
- **Safe alternatives (owner chooses; NOT executed):**
  1. Make `admin_id` nullable and keep `ON DELETE SET NULL` (preserves audit rows, loses actor ID on user deletion). Requires data/behavior review.
  2. Keep `NOT NULL` and change FK to `ON DELETE RESTRICT`/`NO ACTION` (prevents deleting admin users with audit rows; preserves integrity).
  3. Keep `NOT NULL` and use `ON DELETE CASCADE` (deletes audit rows; usually unacceptable for audit trail).
- **Recommendation for decision packet:** prefer option 1 or 2 depending on audit-retention policy; never option 3 without explicit compliance decision. Requires owner-approved migration + rollback SQL.

## Known limitations
- No live DB connection/credentials used; all live statuses are **NOT VERIFIED**.
- SQL script relies on common PostgreSQL/Supabase catalogs (`pg_policies`, `information_schema`, `storage.buckets`); permissions may differ by role.
- Storage object-level policy behavior may need dashboard confirmation even if metadata is readable.
- Backup/PITR, Vercel env values, Auth URL settings, and migration execution history require dashboard/owner access.

## Owner actions required
1. Run `docs/production/sql/01_read_only_security_audit.sql` in Supabase SQL Editor (read-only).
2. Complete `docs/production/STAGE_4_OWNER_CHECKLIST.md`.
3. Confirm whether product-price column migration was actually applied live.
4. Confirm backups/PITR, storage policies, Auth URL config, Vercel env/cron/domain.
5. Provide redacted evidence/results; then request approved remediation plan.

## Remaining production blockers
- F-SEC-001: live `client_price` DB exposure NOT VERIFIED / migration not confirmed applied.
- Live RLS/grants/storage policy state NOT VERIFIED.
- Backup/PITR/Vercel env/cron/domain NOT VERIFIED.
- `admin_audit_logs` schema conflict unresolved (design decision + approved migration needed).
- Real admin/client login not end-to-end tested with valid credentials.
- Existing lint warnings and incomplete UI/a11y/browser QA remain.

**Status:** Audit package ready. Stop/waiting for owner approval. No SQL executed, no code/config changes made.
