# Biozaz Baseline Audit (Phase 0, read-only)

Date: 2026-12-11  
Branch at audit start: `main...origin/main` (latest observed commit: `41386ab Agent host session 1f2c98cf-fa3a-47bd-9f2e-f9dfed9fa2eb - baseline checkpoint`)  
Audit branch created (carrying existing uncommitted work, no stash/reset): `audit/seo-security`

## 1) Workspace / safety state

### Git status (preserve; do not overwrite)
Working tree was dirty before any audit edits. Existing modified tracked files:
- `docs/PROJECT_AUDIT.md`
- `docs/SECURITY.md`
- `docs/SEO.md`
- `next.config.js`
- `package.json`
- `scripts/security-smoke.mjs`
- `src/app/api/admin-users/route.js`
- `src/app/api/feedback/public/route.js`
- `src/app/api/feedback/route.js`
- `src/app/api/notifications/warranty-reminders/route.js`
- `src/app/api/products/route.js`
- `src/app/api/support/route.js`
- `src/app/api/support/track/route.js`
- `src/app/api/warranties/route.js`
- `src/app/blog/[slug]/page.jsx`
- `src/app/blog/page.jsx`
- `src/app/client/page.jsx`
- `src/app/demo/page.jsx`
- `src/app/globals.css`
- `src/app/layout.jsx`
- `src/app/login/page.jsx`
- `src/app/not-found.jsx`
- `src/app/privacy/page.jsx`
- `src/app/products/[slug]/page.jsx`
- `src/app/products/page.jsx`
- `src/app/quote/page.jsx`
- `src/app/solutions/page.jsx`
- `src/app/terms/page.jsx`
- `src/components/AboutPage.jsx`
- `src/components/CategoryPage.jsx`
- `src/components/ContactPage.jsx`
- `src/components/HomeSupportAndRatings.jsx`
- `src/components/SolutionPage.jsx`
- `src/features/admin/AdminPage.jsx`
- `src/features/admin/components/AdminClientPanel.jsx`
- `src/features/admin/components/AdminFeedbackPanel.jsx`
- `src/features/admin/components/AdminHeader.jsx`
- `src/features/admin/components/AdminProductFormPanel.jsx`
- `src/features/admin/components/AdminProductListPanel.jsx`
- `src/features/admin/components/AdminSidebar.jsx`
- `src/features/admin/components/AdminStats.jsx`
- `src/features/admin/components/AdminSupportPanel.jsx`
- `src/features/admin/components/AdminUserDrawer.jsx`
- `src/features/admin/components/AdminUsersPanel.jsx`
- `src/features/admin/components/AdminWarrantyPanel.jsx`
- `src/lib/generateSEO.js`
- `src/lib/site.js`
- `src/middleware.js`
- `tailwind.config.js`

Existing untracked files/directories observed (non-exhaustive):
- `src/features/admin/components/AdminCharts.jsx`
- `src/features/admin/components/AdminConfirmDialog.jsx`
- `src/features/admin/components/AdminDashboard.jsx`
- `src/features/admin/components/AdminEmptyState.jsx`
- `src/features/admin/components/AdminEnquiriesPanel.jsx`
- `src/features/admin/components/AdminPageHeader.jsx`
- `src/features/admin/components/AdminPagination.jsx`
- `src/features/admin/components/AdminPanel.jsx`
- `src/features/admin/components/AdminShell.jsx`
- `src/features/admin/components/AdminStatCard.jsx`
- `src/features/admin/components/AdminStatusBadge.jsx`
- `src/features/admin/components/AdminToasts.jsx`
- `src/features/admin/components/AdminToolbar.jsx`
- `src/features/admin/components/adminNav.js`
- `src/features/admin/components/useCountUp.js`
- `src/lib/adminUsers.js`
- `src/lib/feedbackPrivacy.js`
- `src/lib/supportWarranty.js`
- `tests/` (`adminUsers.test.mjs`, `feedbackPrivacy.test.mjs`, `supportWarranty.test.mjs`)

Notes:
- `.env.local` exists locally (gitignored). It was not read; no secret values recorded.
- No reset/clean/stash/force-push/rebase performed.

## 2) Stack versions (evidence)

From `package.json` / installed packages:
- Next.js: `^16.1.6` (installed `16.4.6`)
- React: `^18.3.1` (installed `18.3.1`)
- React DOM: `^18.3.1` (installed `18.3.1`)
- Tailwind CSS: `^3.4.17`
- Supabase: `@supabase/ssr ^0.12.7`, `@supabase/supabase-js ^2.95.3`
- Other deps: `jspdf`, `lucide-react`, `react-hook-form`
- Node: `v22.21.0`
- npm: `10.9.4`
- App Router: yes (`src/app`)

Scripts: `dev`, `build`, `start`, `lint`, `test:admin-users`, `test:feedback-privacy`, `test:support-warranty`, `test:smoke`.

## 3) Route inventory

### Public pages
- `/` (`src/app/page.jsx`)
- `/about`
- `/products`
- `/products/[slug]`
- `/solutions`
- `/solutions/[slug]`
- `/blog`
- `/blog/[slug]`
- `/contact`
- `/quote`
- `/demo`
- `/ultrasound`
- `/healthcare-it`
- `/diagnostic-equipment`
- `/privacy`
- `/terms`
- `/login`

### Protected/account pages (middleware-protected)
- `/admin`
- `/client` (sign-in page; public exception in middleware)
- `/client/dashboard`
- `/client/feedback`
- `/client/profile`
- `/client/reset` (public exception)
- `/client/support`
- `/client/warranty`

### API routes / server handlers
- `/api/auth/callback`
- `/api/auth/login` (POST sign-in)
- `/api/auth/logout`
- `/api/auth/password`
- `/api/auth/session`
- `/api/admin-users`
- `/api/client-profile`
- `/api/enquiries`
- `/api/feedback` (auth/admin-aware)
- `/api/feedback/public` (aggregate only)
- `/api/notification-settings`
- `/api/notifications`
- `/api/notifications/warranty-reminders`
- `/api/products`
- `/api/products/price`
- `/api/support`
- `/api/support/track`
- `/api/uploads`
- `/api/warranties`

### SEO/system routes
- `src/app/robots.js`
- `src/app/sitemap.js`
- `src/app/opengraph-image.jsx`
- `src/app/twitter-image.jsx`
- icons/manifest under `public/` and `src/app/`

## 4) Auth flow (code evidence)

- Browser sign-in uses `POST /api/auth/login` (`src/components/ClientLoginForm.jsx` -> `src/lib/useAuth.js` -> `src/app/api/auth/login/route.js`). No direct browser `supabase.auth.signInWithPassword` found in `src`.
- Server login route validates email/password presence/format, rate-limits by IP (`auth:login`, 8/10 min), uses server Supabase SSR client, returns generic invalid-credentials message.
- Sessions are managed via `@supabase/ssr` httpOnly cookies (`src/lib/supabase/ssr.js`), SameSite Lax, secure in production. Legacy `biozaz_session` cookie is cleared.
- Middleware (`src/middleware.js`) validates session for protected paths (`/admin`, `/client/*` except `/client` and `/client/reset`), blocks mutating cross-origin API requests (except auth/cron-secret authorized server cases), injects internal access token header for route handlers, and enforces admin role for `/admin`.
- Logout goes through `/api/auth/logout` and clears cookies.
- Password update route exists at `/api/auth/password` (authenticated). No public forgot-password email API route found.

## 5) Tables / RLS / migration status (repo evidence; not live production proof)

### Tables referenced in repo SQL/docs
- `public.clients` (RLS enabled; own select/update policies; role column)
- `public.admin_audit_logs` (RLS enabled; revoked from anon/authenticated)
- `public.warranties` (RLS enabled; own select policy)
- `public.support_tickets` (RLS enabled; own select/insert/update policies)
- `public.feedback` (RLS enabled; own select/insert policies)
- `public.notifications` (RLS enabled; own select/update policies)
- `public.notification_settings` (RLS enabled; own select/insert/update policies)
- `public.enquiries` (migration exists; RLS enabled; revoke anon/authenticated)
- `public.products` (used throughout app; full table/RLS creation not in `supabase_setup.sql` excerpt; column-grant hardening migration exists)

### Migrations
- `docs/migrations/2026-11-28-add-enquiries.sql` — **marked executed/verified 2026-11-29** (in file/docs).
- `docs/migrations/2026-11-29-harden-storage-policies.sql` — **marked approved/executed 2026-11-29**.
- `docs/migrations/2026-11-29-restrict-product-price-column.sql` — **PREPARED, NOT EXECUTED** (owner approval required before running).

### RLS status notes
- Repo SQL shows RLS enabled/policies for listed tables above.
- Storage hardening migration defines `public.is_admin()` and admin/owner-scoped storage object write policies for `product-images` and `client-photos`.
- **Live DB must be verified by owner-run read-only SQL** (`docs/production/sql/01_read_only_security_audit.sql`); repo is not proof of production state.

## 6) Env var names used (names only; no values)

Public:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_GA4_MEASUREMENT_ID`
- `NEXT_PUBLIC_SEARCH_CONSOLE_VERIFICATION`

Server/runtime:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CRON_SECRET`
- `ENQUIRY_WEBHOOK_URL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `RATE_LIMIT_TRUST_PROXY`
- `ALLOWED_DEV_ORIGINS`
- `NODE_ENV`

Not present but relevant to requested hardening:
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (TODO if Turnstile approved)
- `TURNSTILE_SECRET_KEY` (TODO if Turnstile approved)
- dedicated login-hash secret name (TODO; must be server-only)

## 7) Build / lint / audit results

### `npm run lint` (PASS, warnings only)
- 0 errors, 9 warnings (pre-existing): `@next/next/no-img-element` in `ProductModal.jsx`, `ProductQrCode.jsx`; `react-hooks/exhaustive-deps` in `ClientDashboardPage.jsx`, `ClientFeedbackPage.jsx`, `ClientProfilePage.jsx`, `ClientSupportPage.jsx`, `ClientWarrantyPage.jsx`.

### `npm run build` (PASS)
- Next.js 16.4.6 (Turbopack) production build compiled successfully.
- Static generation completed.
- Warnings: React 18 support deprecated in Next 16; `middleware` file convention deprecated in favor of `proxy` (behavior unchanged).

### `npm audit --omit=dev`
- 0 vulnerabilities.

### `npm audit` (including dev)
- 8 vulnerabilities (7 moderate, 1 critical) in dev/tooling chain (`cross-spawn`, `minimatch` via eslint/typescript-eslint toolchain). `npm audit fix` reported as available; not applied.

## 8) Observed risks / verified findings (initial)

- **Uncommitted worktree risk:** large existing modified/untracked set; high chance of accidental overwrite.
- **F-03 (verified):** `src/assets/products.js` Canon Aplio Go contains absolute/unsupported wording (`ensures precision diagnostics`) and `Wireless data transfer & cloud integration` not clearly evidenced by specs shown. Needs owner-reviewed safer wording/TODO.
- **F-05 (partially verified):** Login is server-side + rate-limited (IP 8/10min), but lacks requested hashed-key limits, progressive delays, per-account/cross-account thresholds, CAPTCHA/Turnstile, reset-email throttling flow, auth audit events, and admin unlock runbook.
- **F-06 (verified):** `HomeSupportAndRatings.jsx` shows "No client ratings have been submitted yet" publicly when count is zero.
- **F-09 (verified):** `generateSEO.generateMetaDescription` truncates with `...`.
- **F-11 (verified):** Entity naming inconsistent (`Biozaz`, `BIOZAZ (Pvt) Ltd`, `Biozaz™`).
- **F-12 (verified):** Blog index/post do not render published/updated dates.
- **F-01/F-08/F-10:** code appears to address parts (JSON-LD helpers, title handling, product og:type website) but requires rendered/deployed verification.
- **DB risk:** product price column grant hardening migration prepared but not marked executed; live RLS/grants unknown from repo alone.
- **Headers:** HSTS includes `preload` already (needs owner approval to keep/remove preload policy).
- **CSP:** nonce-based CSP exists in middleware (good direction); needs review against prompt's "report-only first" CSP rollout expectation.
- **No gitleaks binary found:** history scan by pattern found no obvious committed secret values, only env names/docs; full scanner run still recommended.

## 9) Not changed / not run

- No code/config/content fixes applied in Phase 0.
- No tests run beyond lint/build/audit.
- No DB migrations run.
- No deploy/push/commit.
- No Lighthouse/CWV/mobile browser measurements run (environment/tooling not executed).

## 10) Proposed next step (await explicit direction)

Start P0 (small, reviewable): create/fix site-constants centralization + F-11 naming normalization + F-06 hide-empty-ratings + F-03 safe wording proposal/TODOs, then run lint/build and report `git diff --stat`. No commit/push.

## Resolved confirmation from user
- User message: "approve" (interpreted as approval to proceed with the prioritized plan; still no approval given for destructive git actions, commits/push/deploy, DB migrations, or preload/CSP enforcement changes). Specific choices still needed where noted (F-03 wording, Turnstile env names/enablement, nav label rename, preload decision).

## Manual owner actions / TODOs (facts needed)
- Provide verifiable founding year, team/leadership, client names/counts, certifications/accreditations (do not publish placeholders as facts).
- Provide manufacturer-approved Canon Aplio Go wording for diagnostics/cloud integration claim.
- Run/confirm Supabase read-only audit SQL in production/staging and confirm whether `2026-11-29-restrict-product-price-column.sql` was applied.
- Confirm Vercel canonical host/redirect behavior (`www` canonical, http/non-www single-hop redirect).
- Confirm Search Console/Bing/GA4/Turnstile configuration in provider dashboards.
