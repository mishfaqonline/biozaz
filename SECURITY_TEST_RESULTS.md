# Security Test Results

**Date:** 2026-11-29
**Environment:** Local Windows workstation, Node/Next.js production build served via `next start` on `127.0.0.1:3100`. `.env.local` used locally; no credential values are reproduced here.

## Automated checks

| Command | Result | Notes |
| --- | --- | --- |
| `npm run lint` | **PASS** (exit 0) | 0 errors, 14 pre-existing `react-hooks/exhaustive-deps` warnings. Unchanged by the fixes. |
| `npm run build` | **PASS** (exit 0) | 57 static pages generated; all routes compiled. One earlier run failed on a transient Google Fonts fetch; the immediate clean rerun passed. |
| `npm test` | **NOT APPLICABLE** | No `test` script in `package.json`. |
| `npm audit --json` (before fixes) | **FAIL** | 20 advisories: 2 critical, 11 high, 6 moderate, 1 low. |
| `npm audit --json` (after `npm audit fix`) | **PASS with exceptions** | 7 moderate, all transitive dev-only TypeScript-ESLint packages; 0 critical/high. |
| `git grep` secret-pattern scan (working tree + all history) | **PASS** | 0 secret-pattern hits; no `.env*` or key files ever committed. The initial PowerShell scan had a `[RegexOptions]` type error and was rerun with the fully-qualified type before relying on results. |

## Live HTTP verification (post-fix build)

| Request | Expected | Actual | Result |
| --- | --- | --- | --- |
| `GET /` | 200 | 200 | PASS |
| `GET /about` | 200 | 200 | PASS |
| `GET /products` | 200 | 200 | PASS |
| `GET /blog` | 200 | 200 | PASS |
| `GET /solutions/support` | 200 | 200 | PASS |
| `GET /quote`, `/contact`, `/privacy`, `/terms` | 200 | 200 | PASS |
| `GET /login` | 200 | 200 | PASS |
| `GET /client/reset` | 200 | 200 | PASS |
| `GET /sitemap.xml`, `/robots.txt`, `/opengraph-image` | 200 | 200 | PASS |
| `GET /skincare` | 404 | 404 | PASS |
| `GET /admin` (unauth) | 307 → `/login` | 307 | PASS |
| `GET /client/dashboard` (unauth) | 307 → `/login` | 307 | PASS |
| `GET /api/auth/sdk-session` | 404 (removed) | 404 | PASS |
| `GET /api/uploads` | 405 | 405 | PASS |
| `POST /api/uploads` (unauth) | 401 | 401 | PASS |
| `POST /api/uploads` with forged internal header | 401 | 401 | PASS |
| `GET /api/products/price?id=1` (anon) | 401 | 401 | PASS |
| `GET /api/products/price?id=1` with forged header | 401 | 401 | PASS |

## Header verification

Inspected on `GET /login` via `curl -D -`:

- `Content-Security-Policy` with a fresh `'nonce-…'` — **present**
- `Strict-Transport-Security` — **present**
- `X-Frame-Options: DENY` — **present**
- `X-Content-Type-Options: nosniff` — **present**
- `Access-Control-Allow-Origin` — **absent** (intended; no permissive CORS)

## Targeted exploit checks

| Check | Method | Result |
| --- | --- | --- |
| Open redirect in `next` | Mirrored `safeNextPath()` with origin `https://www.biozaz.com` | `/\evil.test` → fallback, `//evil.test` → fallback, `https://evil.test` → fallback, `/client/profile?x=1` → preserved. **PASS** |
| JSON-LD `</script>` breakout | `JSON.stringify(payload).replace(/</g, "\\u003c")` | Escaped output contained no `</script>`. **PASS** |
| Internal header spoofing | `curl -H 'x-biozaz-access-token: forged'` | 401 from protected API. **PASS** |

## Supabase read-only probes

Anon key, `GET /rest/v1/<table>?select=*&limit=1`:

| Table | Status | Row count | Interpretation |
| --- | --- | --- | --- |
| `clients` | 200 | 0 | RLS filters all rows |
| `feedback` | 200 | 0 | RLS filters all rows |
| `support_tickets` | 200 | 0 | RLS filters all rows |
| `warranties` | 200 | 0 | RLS filters all rows |
| `notification_settings` | 200 | 0 | RLS filters all rows |
| `notifications` | 200 | 0 | RLS filters all rows |
| `admin_audit_logs` | 401 | n/a | Denied |
| `enquiries` | 401 | n/a | Denied |
| `products` | 200 | 5 | Public catalogue — expected |

**Former critical failing probe (now fixed):** before remediation, anon `GET /rest/v1/products?select=id,client_price&limit=1` → `200` with `client_price` present. Write probes were deliberately skipped to keep the audit read-only.

## Post-migration verification (after owner applied the pricing migration)

| Probe | Expected | Actual | Result |
| --- | --- | --- | --- |
| Anon `products?select=id,client_price&limit=1` | 401/403 | 401 | PASS — leak closed |
| Anon `products?select=*&limit=1` | 401/403 (includes private column) | 401 | PASS |
| Anon `products?select=id,name,slug&limit=1` | 200 with rows | 200, 1 row | PASS — public catalogue intact |
| Anon `clients?select=id,email,name,role&limit=1` | 0 rows | 200, 0 rows | PASS |
| Anon `notifications?select=*&limit=1` | 0 rows | 200, 0 rows | PASS |
| `GET /products` | 200 | 200 | PASS |
| `GET /products/xario-200-ultrasound` | 200 | 200 | PASS |
| `GET /products/toshiba-aplio-500-ultrasound` | 200 | 200 | PASS |
| `GET /products/vitrea-3d-visualization-software` | 200 | 200 | PASS |
| `GET /sitemap.xml` | 200 | 200 | PASS |
| `GET /api/products/price?id=1` (anon) | 401 | 401 | PASS |

## Prior verified database work (from earlier migration verification)

- `public.enquiries`: service role `200` / 0 rows, anon `401`, valid POST `201`, invalid/honeypot `400`, rate limit `429` on 6th request, unauth admin GET `401`, cron `503`. Six test rows were deleted; final count 0.
- Storage policy migration executed and confirmed; existing image URLs unchanged.

## Production deployment verification

Owner authorized merging `biozaz-transformation` into `main` and deploying. The fast-forward merge pushed `efed154` to `origin/main`; Vercel's GitHub integration reported `Vercel=success — Deployment has completed`.

Live smoke test against `https://www.biozaz.com`:

| Check | Result |
| --- | --- |
| `/`, `/about`, `/products`, `/blog`, `/solutions/support`, `/quote`, `/contact`, `/privacy`, `/terms` | 200 |
| `/login`, `/client/reset`, product detail page | 200 |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | 200 |
| `/skincare` | 404 (unchanged) |
| `/admin`, `/client/dashboard` unauthenticated | 307 |
| `/api/auth/sdk-session` | 404 |
| `/api/products/price?id=1` anonymous and with forged internal header | 401 |
| Nonce CSP, HSTS, `X-Frame-Options: DENY`, `nosniff` on live responses | present |
| `Access-Control-Allow-Origin` on live responses | absent |

## Not verified in this environment

- Provider-side env vars, deployment target (Vercel vs existing `netlify.toml`), monitoring/alerting and backup schedules — no Vercel/Netlify/Supabase CLI authentication available.
- Authenticated end-to-end browser flows requiring real user credentials.
