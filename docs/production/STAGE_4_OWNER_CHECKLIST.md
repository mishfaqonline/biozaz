# STAGE_4_OWNER_CHECKLIST

Date: 2026-05-15
Purpose: Owner-run, read-only verification for Biozaz Supabase/Vercel security state. No SQL execution by agent. No production changes.

## Safety rules
- Do **not** run any INSERT/UPDATE/DELETE/DDL/TRUNCATE commands.
- Do **not** expose secrets (service role key, anon key, JWTs, passwords, cron secrets, tokens).
- Do **not** apply migrations during this checklist unless you explicitly approve a separate change window.
- Record evidence as screenshots/notes with sensitive values redacted.

## A. Supabase SQL Editor (read-only SQL checks)
**Can be performed with SQL (owner-run):** schema/RLS/policy/grant/constraint/function/storage-metadata inspection.

1. Open Supabase Dashboard for the Biozaz project.
2. Go to **SQL Editor**.
3. Open repo file `docs/production/sql/01_read_only_security_audit.sql`.
4. Paste/run the full script.
5. Save results (CSV/screenshot) for these critical checks:
   - `products` grants/column privileges: `anon`/`authenticated` must NOT have SELECT on `client_price`.
   - `admin_audit_logs`: confirm whether `admin_id` is NOT NULL and FK uses `ON DELETE SET NULL` (conflict).
   - RLS enabled on clients/warranties/support_tickets/feedback/notifications/notification_settings/enquiries/admin_audit_logs.
   - No permissive public policies on `enquiries` and no table grants to anon/authenticated for `enquiries`/`admin_audit_logs`.
   - Storage `objects` policies include admin-only product-image write policies and owner-scoped client-photo policies.
6. If any SQL query errors due permissions/catalog differences, mark **NOT VERIFIED** and use dashboard checks below.

### Expected secure results (high level)
- `products.client_price`: no anon/authenticated column SELECT privilege. (Current repo migration indicates this may still be pending live.)
- `enquiries`: RLS enabled; no anon/authenticated grants/policies.
- `admin_audit_logs`: RLS enabled; no anon/authenticated grants/policies.
- `clients/warranties/support_tickets/feedback/notifications/notification_settings`: RLS enabled with own-row policies only.
- `storage.objects`: product image insert/update/delete limited to admin path rules; client photos limited to owner path.

## B. Supabase Dashboard checks (not fully provable by repo SQL)
**Requires dashboard (or limited by SQL permissions):**

### Backups / PITR
1. Supabase Dashboard -> **Project Settings / Database / Backups** (or platform equivalent).
2. Confirm backups are enabled, schedule/frequency, retention, and whether PITR is enabled.
3. Record restore procedure owner/runbook and last successful backup indicator (do not run restore).
4. Status: VERIFIED / NOT VERIFIED.

### Storage policies / buckets
1. Dashboard -> **Storage** -> buckets `product-images`, `client-photos`.
2. Confirm bucket visibility matches intended design (public read for product images only if required; client photos private as designed).
3. Confirm policies match `docs/migrations/2026-11-29-harden-storage-policies.sql` intent.
4. Do not upload/delete/modify files.

### Auth URL configuration
1. Dashboard -> **Authentication -> URL Configuration**.
2. Confirm Site URL is production canonical (`https://www.biozaz.com` or approved canonical).
3. Confirm Redirect URLs include approved production callback/reset URLs and localhost only where intentionally needed for dev.
4. Do not paste or rotate secrets.

### Database migration history
1. Dashboard -> **Database -> Migrations** (if used) / SQL history.
2. Confirm whether `2026-11-29-restrict-product-price-column.sql` was executed.
3. Confirm whether `2026-11-29-harden-storage-policies.sql` was executed in live DB (repo comment says approved/executed; live proof required).

## C. Vercel checks (dashboard; no secrets)
**Requires Vercel dashboard access:**
1. Vercel Project -> **Settings -> Environment Variables**.
2. Confirm presence (not values) of required vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SITE_URL, CRON_SECRET (and optional UPSTASH/rate-limit/webhook/GA vars as used).
3. Confirm Production domain is canonical and HTTPS enforced.
4. Confirm cron/job configuration for warranty reminders uses secret header and correct endpoint.
5. Confirm deployment protection/build settings align with repo (`npm run build`).

## D. Owner actions for reported local login issue (manual, safe)
- Test admin/client login with your own existing accounts in the same Supabase project as `.env.local`.
- If admin redirects unauthorized: verify `public.clients.role='admin'` for that user (SQL read-only check).
- If reset emails fail: verify Supabase Auth redirect URLs.
- Do not share passwords or secrets in chat/logs.

## E. Evidence to capture
- SQL result export (redacted)
- RLS/grants/policy screenshots
- Backup/PITR settings screenshot
- Storage bucket/policy screenshot
- Auth URL settings screenshot
- Vercel env names screenshot (values hidden)
- Final status per item: VERIFIED / NOT VERIFIED / ISSUE FOUND / OWNER ACTION REQUIRED
