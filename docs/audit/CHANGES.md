# Audit Changes Log

## 2026-12-11 (audit/seo-security)

### Phase 0 (baseline)
- Created branch `audit/seo-security` carrying existing uncommitted work (no stash/reset).
- Added `docs/audit/BASELINE.md` with stack/routes/auth/RLS-evidence/env-name inventory and verification results.

### P0/P1 fixes applied (small/reviewable)
- `src/components/HomeSupportAndRatings.jsx`: hide public rating summary when there are no ratings (F-06).
- `src/lib/generateSEO.js`: stop truncating generated meta descriptions with `...`; trim cleanly (F-09).
- `src/components/Breadcrumbs.jsx`: semantic breadcrumb markup (`nav > ol > li`, `aria-current`).
- `src/lib/site.js`: centralized brand/legal entity naming constants; metadata uses centralized brand (F-11).
- `src/app/layout.jsx`, `src/components/Footer.jsx`, `src/components/Navbar.jsx`: use centralized naming; renamed public nav "Login" to "Client portal" (approved).
- `src/assets/products.js`: removed unsupported absolute Canon Aplio Go diagnostic/cloud claim; added TODO for manufacturer-approved wording (F-03, no invented claims).

### F-05 login hardening (partial but functional)
- `src/app/api/auth/login/route.js`: server-side login kept; generic invalid-credentials response; burst limit + hashed throttle checks; progressive delay; Turnstile required after threshold (when configured); hashed auth audit events.
- `src/lib/authRateLimit.js`: hashed identifier rate-limiting (HMAC SHA-256), progressive delay, account/IP thresholds, Turnstile server verification.
- `src/lib/authAudit.js`: hashed auth audit logging to Supabase table (best-effort; no secrets/PII).
- `src/components/ClientLoginForm.jsx`, `src/lib/useAuth.js`: Turnstile UI/token pass-through only when required.
- `src/middleware.js`: CSP allowlist extended for Cloudflare Turnstile domains.
- New prepared migrations (NOT executed): `docs/migrations/2026-12-11-auth-rate-limits.sql`, `docs/migrations/2026-12-11-auth-audit-logs.sql`.

### SEO/AEO pass (safe)
- `src/content/solutions.js`, `src/components/SolutionPage.jsx`: added direct-answer blocks (40-60 word targets) on solution guides.
- `src/app/blog/page.jsx`, `src/app/blog/[slug]/page.jsx`: visible published dates and author label; Article JSON-LD uses centralized legal name; no fake `dateModified`.
- `src/app/sitemap.js`: adds `/resources/glossary` and sets `lastModified` for blog routes from known publish dates.
- `src/app/resources/glossary/page.jsx`: added glossary (DICOM/PACS/RIS/HL7/VNA/zero-footprint viewer).
- `scripts/validate-jsonld.js`: local rendered-page JSON-LD sanity validator.
- `docs/security/RUNBOOK.md`, `docs/seo/CHECKLIST.md`: owner runbooks/checklists.

## Verification
- `npm run lint`: pass (0 errors, 8 pre-existing warnings)
- `npm run build`: pass (Next.js 16.4.6 Turbopack; existing middleware->proxy deprecation warning)

## Not done / blocked / manual
- No commit/push/deploy.
- No DB migrations executed.
- No public password-reset email flow exists in code; reset throttling for that flow remains TODO if added.
- Distinct-email-per-IP counting is best-effort in memory unless promoted to durable schema.
- CSP remains enforcing nonce CSP (not report-only). HSTS preload remains enabled (kept per approval).
- Owner must provide real facts (founding year/team/certs/client proof) and manufacturer-approved product wording before publishing those claims.