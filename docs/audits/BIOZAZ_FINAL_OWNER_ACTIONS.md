# BIOZAZ Final Owner Actions (Prioritized)

- **Date:** 2026-12-12
- **Verdict:** NOT READY — BLOCKED

## Owner Decisions / Approvals Required
1. **Release scope / git:** confirm whether to include/commit/push the uncommitted local fixes (`src/app/api/auth/login/route.js`, `src/lib/authRateLimit.js`, `tests/authRateLimit.test.mjs`) and the `docs/audits/*` reports created this run. (Agent did not commit.)
2. **Deploy approval:** explicit approval required before any preview/production deploy.
3. **DB hardening approvals:** per-object approval for any P2/P3/P4 SQL (no blanket revokes). Do not execute `2026-11-29-restrict-product-price-column.sql`.

## External Actions (Privileged)
1. **P1A (Supabase privileged path):** execute approved `supabase_admin` public table+sequence default-ACL revoke in `public` schema (SQL in `docs/audits/BIOZAZ_FINAL_DATABASE_BLOCKERS.md`) via Supabase Dashboard/Support-supported role. Then run read-only post-verification query (expected 0 rows).
2. **Vercel/domain:** fix apex `biozaz.com` -> `www.biozaz.com` to a single permanent redirect (301/308). Verify Vercel project/env for `prj_0MSO0VeW9kMHrZLatMhXJqzm2yrV`.
3. **Deploy parity:** deploy approved code to production (after approval), then re-run read-only smoke and confirm `production_headers` passes (CSP nonce present).
4. **CSP rollout:** after prod parity, evaluate `CSP_MODE=enforce` with evidence; keep report-only until verified.

## Manual QA (Authorized Test Accounts Required)
- Admin login/logout/session expiry.
- Client A cannot access Client B data (IDOR checks).
- Password recovery flow.
- Admin RBAC boundaries and support/warranty/notifications/product workflows.

## Content / Evidence Required (No Invention)
- Manufacturer-approved Canon Aplio Go wording and trademark styling.
- Founding year, leadership/team facts.
- Publishable client names/counts (only with permission).
- Certifications/accreditations (only if real and verifiable).

## Post-Deploy Verification
- Re-run `node scripts/security-smoke.mjs` against production.
- Confirm apex redirect permanent.
- Confirm legacy Canon URL 301 to canonical.
- Confirm sitemap/robots/canonical headers.
- Google/Bing Search Console revalidation (owner access).