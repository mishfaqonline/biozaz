# Baseline Report

Date: 2026-05-15 (local audit run)

## Repository / environment
- Repo: D:\Biozaz (git)
- Branch: main
- HEAD: 0e39c6974b862ca3738673abd402de4aa4326e08
- Package manager: npm (package-lock.json present)
- Node/Next: Next.js 16.1.6, React 18.3.1, JS/JSX (no TypeScript), Tailwind 3.4.17, Supabase SSR/JS
- Hosting config: next.config.js + Vercel-compatible App Router; no vercel.json in repo

## Working tree (preserved; not discarded)
Modified (pre-existing redesign/logo work, uncommitted):
- src/app/admin/layout.jsx, src/app/client/layout.jsx, src/app/globals.css, src/app/layout.jsx, src/app/login/page.jsx, src/app/page.jsx, src/app/products/[slug]/page.jsx
- src/assets/products.js, src/components/EnquiryFormClient.jsx, src/components/Footer.jsx, src/components/HomePage.jsx, src/components/Navbar.jsx, src/components/ProductPdfButton.jsx, src/components/Slider.jsx, src/components/WhatsAppButton.jsx
- src/components/ui/Badge.jsx, Button.jsx, OverlayPanel.jsx, PageShell.jsx, SectionHeader.jsx
- src/content/categories.js, src/content/solutions.js, src/lib/site.js, src/utils/image.js, tailwind.config.js
Untracked (pre-existing redesign/logo work):
- public/apple-touch-icon.png, public/favicon-16.png, public/favicon-32.png, public/favicon-48.png, public/favicon.ico, public/icon-192.png, public/icon-512.png, public/icon.png, public/images/*, public/logotm2.png, public/site.webmanifest
- src/app/apple-icon.png, src/app/favicon.ico, src/app/icon-192.png, src/app/icon.png, src/assets/images/biozaz-logo.png, src/components/ProductGallery.jsx

## Baseline commands (actual results)
| Command | Result | Notes |
|---|---|---|
| `npm run lint` | PASS (exit 0) | 0 errors, 14 warnings (pre-existing hook dependency/img warnings in admin/client/ProductModal/ProductPdfButton legacy areas) |
| `npm run build` | PASS (exit 0) | Next.js 16.1.6 Turbopack production build completed; routes generated |
| `npm run test:smoke` (default base https://www.biozaz.com) | PASS (15/15) | Re-run passed fully. Earlier run in this session failed mid-run with transient `fetch failed` after 5 passing checks; re-run confirms all checks pass against live production. |
| TypeScript check | NOT RUN | No TypeScript config/script; project is JS/JSX |
| Unit/integration/e2e tests | NOT RUN | No test framework/scripts configured |

## Smoke checks passed (live production)
- public_home 200
- protected_admin_redirect 307 to /login?next=%2Fadmin&error=sign_in_required
- no_cookie_redirect_reason sign_in_required
- invalid_cookie_redirect_reason session_expired
- anon_session 200 null user
- removed_sdk_session 404
- protected_pricing 401
- forged_internal_header_rejected 401
- anon_enquiries_blocked 401
- public_feedback_anonymous 200 (no client identifiers exposed)
- csrf_origin_required 403
- valid_origin_reaches_validation 400
- production_headers CSP nonce present, no *.supabase.co wildcard, no unsafe-eval, HSTS/XFO/nosniff present, no ACAO
- sitemap_canonical_https 28 canonical https://www.biozaz.com URLs
- robots_sitemap 200 includes canonical sitemap

## Baseline gaps / blocked
- Smoke validates live production, not local uncommitted worktree changes.
- No local automated browser/auth CRUD/responsive/a11y/perf tests.
- No live Supabase DB/RLS/grant/storage verification from this environment (credentials/access not used for DB inspection).
- Vercel env/cron/backup settings not verified.
Addendum (2026-05-15 Stage 4 local auth investigation):
- Admin login: NOT TESTED with real credentials; local auth API path responds (401 invalid creds, 400 invalid input, 403 missing origin, 200 session endpoint). No code defect reproduced.
- Client login: NOT TESTED with real credentials; same endpoint/UI flow as admin.
- Root-cause candidates to check manually (no secret exposure): wrong account/password, account in different Supabase project than `.env.local`, unconfirmed/banned user, missing `public.clients` profile row, admin missing `role='admin'`, Supabase Auth URL config mismatch, browser blocked cookies/extensions.
- Safe code fixes applied: `src/lib/useAuth.js` sign-in uses same-origin credentials/no-store/safe JSON parse/email normalization; `src/app/api/auth/login/route.js` validates email format, normalizes email, rate limit 8/10min/IP.
- Regression: lint PASS (exit 0), build PASS (exit 0). Local dev probe PASS for API behavior. Live smoke PASS 15/15 against production (separate from local).

Addendum (2026-05-15 login button diagnosis):
- Confirmed root cause for "Sign In does nothing" on /login and /client: shared src/components/ui/Button.jsx forced native buttons to 	ype="button" when no type prop was provided, preventing form submission. Both pages use the same ClientLoginForm.jsx.
- Fix (local, uncommitted): Button preserves native submit behavior; explicit 	ype="submit" added to login/support/profile/reset form submit buttons; login form uses full navigation after successful auth for httpOnly cookie application.
- Evidence: code diff + local API probes (POST /api/auth/login returned expected 400/401/403 responses when called). Browser click/DevTools automation NOT RUN (no browser automation tool available).
- Real admin/client credential login: NOT TESTED (no credentials).
- Regression: 
pm run lint exit 0; 
pm run build exit 0.
