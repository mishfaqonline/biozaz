# Staging Migration Runbook (prepared, not executed)

## Scope
Prepared migrations (review only; NOT executed by agent):
- `docs/migrations/2026-11-29-restrict-product-price-column.sql` (existing, still not executed)
- `docs/migrations/2026-12-11-auth-rate-limits.sql` (new)
- `docs/migrations/2026-12-11-auth-audit-logs.sql` (new)

## Safety notes / review
- No `DROP`, `TRUNCATE`, or `DELETE` statements in the prepared forward migrations.
- `2026-11-29-restrict-product-price-column.sql`: revokes broad table SELECT for `anon/authenticated` on `public.products`, then grants SELECT only on public catalogue columns (excludes `client_price`). No data mutation.
- `2026-12-11-auth-rate-limits.sql`: creates `public.auth_rate_limits` table (if not exists), indexes, enables RLS, revokes public/anon/authenticated access, creates `check_and_record_login_attempt` and `admin_unlock_login` functions as `SECURITY DEFINER` with fixed `search_path=public`, revokes execute from public/anon/authenticated and grants execute to `service_role` only.
- `2026-12-11-auth-audit-logs.sql`: creates `public.auth_audit_logs` table (if not exists), indexes, enables RLS, revokes public/anon/authenticated access. No function grants.

## App code impact (products.price / client_price)
Code that reads `products.client_price`:
- `src/app/api/products/price/route.js` — protected endpoint; reads `id,client_price` using **service-role** server client after session/auth checks. Should continue to work after column grant restriction.
- `src/app/api/products/route.js` — admin CRUD; uses service-role server client. Handles/validates `client_price` input.
- `src/lib/productFields.js` — strips private `client_price`/`clientPrice` from public product responses.

Code/pages that do NOT select `client_price`: public catalogue/UI uses `toPublicProduct()` / public selects (`id,name,category,slug,...`) and does not expose client price.

Expected impact of `2026-11-29-restrict-product-price-column.sql`:
- Anonymous/authenticated direct PostgREST selects including `client_price` should fail (intended).
- Public catalogue selects without `client_price` should still work.
- Service-role server routes (including protected price endpoint/admin CRUD) should still work.

## Staging apply order (owner action)
1. **Backup first** (Supabase staging backup/snapshot/PITR checkpoint as available). Record timestamp.
2. Apply `docs/migrations/2026-12-11-auth-rate-limits.sql`.
3. Apply `docs/migrations/2026-12-11-auth-audit-logs.sql`.
4. Apply `docs/migrations/2026-11-29-restrict-product-price-column.sql` (after confirming no anon/authenticated code path selects `client_price`).
5. Deploy app code that uses the new limiter/audit behavior.

## Verification (staging)
- `auth_rate_limits` table exists; RLS enabled; anon/authenticated have no table privileges.
- `check_and_record_login_attempt` and `admin_unlock_login` exist; execute granted to `service_role` only.
- `auth_audit_logs` table exists; RLS enabled; anon/authenticated have no table privileges.
- Login with wrong password returns generic error; repeated failures trigger limiter/block (generic error) and no account enumeration.
- Public products API/page works without `client_price`.
- `GET /rest/v1/products?select=id,client_price&limit=1` as anon returns 401/403 (after price-column migration).
- `GET /rest/v1/products?select=id,name,slug&limit=1` as anon returns 200.
- Protected `/api/products/price?id=<id>` works for signed-in authorized client and returns expected shape.

## Rollback
Rollback SQL (prepared, not executed): `docs/migrations/rollback/`
- `2026-11-29-restrict-product-price-column.rollback.sql`
- `2026-12-11-auth-rate-limits.rollback.sql`
- `2026-12-11-auth-audit-logs.rollback.sql`

Rollback order (if needed): reverse of apply order; re-test public catalog and login after rollback.
