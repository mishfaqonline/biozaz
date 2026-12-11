# Release Plan (Staging -> Production)

Status: PREPARED (local only). No push/deploy/migration run performed.

## Scope
- Release includes: auth/session/login hardening, API hardening, admin+client dashboard refactors, SEO/AEO/metadata/schema/content safety fixes, small UI/a11y fixes, audit/security docs.
- Excluded from commits: `BingSiteAuth.xml` (untracked, pending owner confirmation), `.env*`, `node_modules`, `.next`.

## Pre-deploy (staging)
1. Confirm backup exists (local + Supabase staging backup/PITR checkpoint).
2. Apply migrations on **staging** first (owner action), in order:
   - `docs/migrations/2026-12-11-auth-rate-limits.sql`
   - `docs/migrations/2026-12-11-auth-audit-logs.sql`
   - `docs/migrations/2026-11-29-restrict-product-price-column.sql` (after code deploy/compat confirmed)
3. Set/verify env vars (names only; no values in repo):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` / publishable key used by project
   - `SUPABASE_SERVICE_ROLE_KEY` (server only)
   - `NEXT_PUBLIC_SITE_URL` (canonical/metadata)
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (if Turnstile enabled)
   - `TURNSTILE_SECRET_KEY` (if Turnstile enabled)
   - `AUTH_RATE_LIMIT_SECRET` (recommended dedicated secret)
   - `CSP_MODE` (`report-only` default; set to `enforce` only after verification)
4. Deploy to Vercel Preview (not production).

## Vercel Preview test list
- Public: home, products, product detail, category, solutions, solution detail, blog, blog detail, glossary, contact, quote, demo, privacy, terms, 404.
- Auth: login success/failure (generic error), logout, expired/invalid session redirect, admin route guard, client route guard.
- Admin dashboard: login/logout, dashboard/charts, products create/edit/delete, clients, warranties, support tickets, feedback, notifications, admin users, enquiries.
- Client dashboard: login/logout, dashboard/charts, warranties, support ticket create/track, feedback, profile edit, notifications.
- Security checks: no secrets in client bundle, `/api` blocked by robots, `/admin` `/client` `/login` noindex, CSRF/origin rejection on mutating API where applicable.
- Stability: no rapid `/api/auth/session` loop, no 429, no relogin on scroll/idle (home + dashboards).
- SEO: canonical/title/H1/JSON-LD valid on home, product, PACS, contact, blog.

## Go / No-Go criteria
**Go** only if:
- Lint/build pass on release commit.
- All critical smoke tests pass (auth guards, admin/client core flows, no console-blocking errors).
- Migration verification passes on staging.
- No secret exposure, no PII leakage in public endpoints.
- No auth/session storm or 429 regressions.

**No-Go** if:
- Any admin/client auth bypass or broken login/logout.
- Public endpoint leaks private data (client_price, feedback PII, ticket PII).
- Migration breaks public catalog or protected price endpoint.
- CSP breaks required flows in enforce mode (keep report-only).

## Rollback plan
- **App:** promote previous Vercel deployment (no force push/reset).
- **DB:** run prepared rollback SQL in `docs/migrations/rollback/` only if needed (reverse order). Re-test after rollback.
- **Secrets/keys:** if any secret suspected exposed, rotate in Supabase/Turnstile/Vercel dashboards and redeploy; invalidate sessions as needed.
- **HSTS/CSP:** if CSP blocks required resources, set `CSP_MODE=report-only`; if HSTS causes issue, follow runbook rollback (reduce max-age/remove preload directives as appropriate).
