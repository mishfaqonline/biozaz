# BIOZAZ Security Audit (Local, Evidence-Based)

**Date:** 2026-12-12  
**Mode:** Local code inspection + local tests/build + read-only production smoke checks. No production DB changes, no deploy.

## Scope Reviewed
- `src/middleware.js`, `src/lib/supabase/*`, `src/lib/adminAuth.js`, `src/lib/apiErrors.js`, `src/lib/rateLimit.js`, `src/lib/authRateLimit.js`
- API routes under `src/app/api/**` (auth, products, feedback, enquiries, uploads, admin-users, support, warranties, notifications, client-profile)
- Public/private layouts for indexation controls
- Existing migrations/docs in `docs/migrations`, `docs/security/RLS_AUDIT.sql`

## Verified Controls
- **CSRF/origin:** Middleware blocks mutating `/api/*` requests without same-origin/allowed fetch-site; server-to-server auth/cron-secret path documented.
- **Auth/session:** Server-side Supabase SSR cookies (`httpOnly`), middleware strips client-supplied internal access-token header and forwards token only from real session.
- **Protected areas:** `/admin` and `/client` guarded at edge (except `/login`, `/client`, `/client/reset`); admin role checked server-side.
- **RBAC/authorization:** Admin routes use server-side admin checks (`getAdminUserByRole`/service client + token). Client-owned routes scope by authenticated user.
- **Rate limiting:** Present on sensitive/public endpoints (login burst + DB-backed throttle, admin-users, products, feedback, enquiries, uploads, cron).
- **Input validation:** Product validation, enquiry validation, upload type/size/signature checks, login email/password checks.
- **Error handling:** Generic `serverError()` responses; no stack traces returned.
- **Secret handling:** No secrets exposed in reports; env var names only.
- **Uploads:** Admin-only for product images; content-type derived from bytes (JPG/PNG/WebP signatures), 5MB limit, scoped object paths.
- **Cron endpoint:** Fails closed when `CRON_SECRET` missing; timing-safe secret compare.
- **Feedback privacy:** Public endpoint returns aggregate `{averageRating,count}` only.

## Fix Implemented (Local)
- `src/app/api/auth/login/route.js`: fail-closed throttle-store outage now returns controlled `503` (`Retry-After`) instead of risking unhandled 500; record/audit writes made non-fatal with server logging. Preserves fail-closed login behavior.

## Remaining Risks / Blockers (Approval/External)
- **P1A default ACL (public schema, supabase_admin-owned future tables/sequences):** approved SQL prepared previously; execution blocked by DB role authority (current CLI role not member of `supabase_admin`). Needs Supabase Support/privileged Dashboard execution + post-verification.
- **P2/P3/P4 hardening:** broad grants/RLS gaps on other tables/sequences/functions require owner-reviewed SQL and verification.
- **Migration drift:** `2026-11-29-restrict-product-price-column.sql` not executed (premise mismatch); historical "executed" migrations not re-verified live in this run.
- **Prod behind local code:** read-only prod smoke failed `production_headers` (CSP nonce missing on prod). Legacy Canon redirect currently returns 301 on prod (observed now), but full deployment parity not verified.
- **Auth/RBAC live tests:** no authorized admin + 2 client test accounts for real IDOR/session/logout/password-recovery smoke.
- **CSP enforce mode:** currently report-only by default (`CSP_MODE`); enforce only after production evidence.

## No Production DB Changes Made
No SQL executed during this run.