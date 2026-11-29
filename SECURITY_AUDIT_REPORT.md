# Security Audit Report — Biozaz

**Audit date:** 2026-11-29
**Scope:** Full repository, current deploy candidate (`biozaz-transformation`), including Supabase config, RLS/storage policies, authentication, all API route handlers, client-side rendering, dependencies, headers/CSP, deployment config and git history.
**Method:** Static source review, `git` history inspection, `npm audit`, `npm run lint`, `npm run build`, read-only Supabase REST probes (anon and service role) and live HTTP checks against `next start`.
**Baseline:** `main` / `origin/main` = `861600c` (unchanged). Working branch head includes `78e6f67` plus the dependency lockfile fix and this report set.

## Status legend

| Status | Meaning |
| --- | --- |
| `PASS` | Verified correct; no change required |
| `FIXED` | Confirmed issue remediated and re-verified |
| `FAIL` | Confirmed issue still open at time of reporting |
| `NEEDS MANUAL ACTION` | Provider-side or owner-authorized step required |
| `NOT APPLICABLE` | Feature does not exist in this application |
| `NOT VERIFIED` | Could not be tested in this environment |

## 27-point results

| # | Check | Status | Severity | Component | Finding / Risk | Fix / Action | Test | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Repository state & branch isolation | `PASS` | INFO | Git | Uncommitted auth refactor was in flight; production branch had to remain untouched. | All work isolated on `biozaz-transformation`; `main`/`origin/main` verified at `861600c`. | `git rev-parse main origin/main HEAD` | PASS — main unchanged |
| 2 | Git history secret scan | `PASS` | HIGH | Git history | Committed credentials could persist forever. | None needed. Corrected regex scan found no secret patterns and no secret filenames in any commit. | `git log -p --all` pattern scan; `git log --all --name-only` | PASS — 0 hits |
| 3 | Hardcoded secrets in source | `PASS` | HIGH | Source tree | Hardcoded keys would be readable by anyone with repo access. | None found; all secrets referenced via `process.env`. | `git grep` for token/key/webhook patterns | PASS — 0 hits |
| 4 | Env files & `.gitignore` | `PASS` | HIGH | Config | `.env` files could be committed. | Only `.env.example` tracked; `.env`, `.env.*` ignored and verified with `git check-ignore`. | `git ls-files`, `git check-ignore -v` | PASS |
| 5 | `NEXT_PUBLIC_*` exposure | `PASS` | MEDIUM | Config | Secret values in `NEXT_PUBLIC_*` are shipped to browsers. | 5 names in use: Supabase URL, anon key, site URL, GA4 ID, Search Console verification. None is secret. | Static grep of `src`, `next.config.js` | PASS |
| 6 | Dependency vulnerabilities | `FIXED` | CRITICAL | `package-lock.json` | 20 advisories (2 critical, 11 high) incl. Next.js request smuggling and jsPDF PDF injection. | `npm audit fix` applied in-range updates (`next` 16.4.6, `jspdf` 4.2.1 and transitive patches). | `npm audit --json` before/after | FIXED — 0 critical/high; 7 moderate remain, all transitive dev-only TypeScript-ESLint packages |
| 7 | Unused / unnecessary dependencies | `PASS` | LOW | `package.json` | Unused packages enlarge attack surface. | Every runtime dependency is used; `jspdf` used by `ProductPdfButton.jsx`, `@supabase/ssr` used by `ssr.js`. | Source import grep | PASS |
| 8 | Dangerous code sinks (XSS) | `FIXED` | MEDIUM | `JsonLd.jsx` | `JSON.stringify` did not escape `</script>`, allowing DB content to break out of the JSON-LD script element. | Escape `<` to `\u003c` before injection. No `eval`, `new Function`, `document.write` or `.innerHTML =` found. | Local payload test with `</script><script>alert(1)</script>` | FIXED — escaped |
| 9 | Public assets exposure | `PASS` | LOW | `public/` | Backups, configs or source maps could be downloaded. | Only `complogo.svg` and `logotm2.svg` present. | Directory listing | PASS |
| 10 | Authentication mechanism | `FIXED` | HIGH | `src/lib/supabase/ssr.js`, auth API | Legacy cookie helper allowed client-readable session state. | Replaced with `@supabase/ssr` httpOnly cookies (`Secure` in prod, `SameSite=Lax`, path `/`); old `sessionCookie.js` / `SessionCookieSync.jsx` removed. | Source review + `Set-Cookie` attributes | FIXED |
| 11 | Session token exposure to JS | `FIXED` | CRITICAL | `api/auth/sdk-session`, `SupabaseClientBootstrap` | Endpoint returned access **and refresh** tokens to browser JS on every authenticated page load; XSS or a trusted script could exfiltrate a long-lived session. | Removed the endpoint and global bootstrap; uploads moved to a server-authoritative route so no Supabase token reaches client JS. | `GET /api/auth/sdk-session` → 404; grep for callers → 0 | FIXED |
| 12 | Password / reset flow | `PASS` | MEDIUM | `api/auth/password`, `api/auth/callback` | Weak passwords or replayable reset links. | 10/min IP limit, 8-char minimum, recovery tokens passed via URL hash to a server callback. | Source review | PASS |
| 13 | Admin authorization | `PASS` | CRITICAL | `middleware.js`, admin APIs | Non-admin users reaching admin pages/actions. | Edge role check plus service-role role verification in admin APIs; audit logs written for mutations. | `GET /admin` unauthenticated → 307 to `/login?error=session_expired` | PASS |
| 14 | Client data scoping (IDOR) | `PASS` | CRITICAL | Client APIs | Service-role queries could leak other clients' records if not scoped. | Every sensitive query is scoped by `.eq("id"/"client_id"/"user_id", authenticatedUser.id)`; no client-supplied row IDs accepted for reads. | Source review of all `.from(...)` call sites | PASS |
| 15 | API input validation | `FIXED` | MEDIUM | All API routes, `uploads.js` | Malformed JSON and client-only upload checks. | JSON parse guards, typed field validation, server-side magic-byte/size/extension validation in `/api/uploads`. | Unauth upload → 401; forged header → 401; malformed bodies → 400 | FIXED |
| 16 | CSRF & CORS | `PASS` | MEDIUM | Cookie config, headers | Cross-site state changes. | `SameSite=Lax` + `Secure` httpOnly cookies; no `Access-Control-Allow-Origin` header, so cross-origin JSON POSTs require a blocked preflight. Origin-header validation recommended as defence in depth. | Live header inspection: `cors_allow_origin=False` | PASS |
| 17 | Rate limiting | `FIXED` | MEDIUM | `rateLimit.js`, all write endpoints | Brute-force and spam. | Shared limiter with optional durable Upstash backend; applies to login, password, enquiries, products, uploads and support track. | Login/enquiries/upload probes (earlier verification: 429 on threshold) | FIXED |
| 18 | Internal header trust | `FIXED` | HIGH | `middleware.js`, `ssr.js` | Browser could send `x-biozaz-access-token: forged` and be treated as authenticated. | Middleware deletes any client-supplied internal header and only sets it after `auth.getSession()` succeeds. | `GET /api/products/price` with forged header → 401 | FIXED |
| 19 | Error handling / info disclosure | `NEEDS MANUAL ACTION` | LOW | Several API routes | Raw Supabase `error.message` is returned to clients, revealing internal schema/detail. | Replace with generic client messages and log details server-side. | Source review | OPEN (low) |
| 20 | RLS on sensitive tables | `PASS` | HIGH | Supabase RLS | Anonymous access to client records. | RLS enabled on clients, warranties, support_tickets, feedback, notifications, notification_settings, admin_audit_logs, enquiries. Anon queries return **0 rows** on all client tables and 401 on audit logs/enquiries. | Read-only REST probes with anon key | PASS |
| 21 | Column-level pricing protection | `FIXED` | **CRITICAL** | `public.products`, anon/authenticated roles | `GET /rest/v1/products?select=id,client_price` with the public anon key returned pricing, bypassing `/api/products/price`. | Owner-approved migration `2026-11-29-restrict-product-price-column.sql` executed in SQL Editor: table-level SELECT revoked, only the 13 public columns granted. | Post-fix anon probe → `401` for `client_price` and `select=*`; public columns → `200` with rows; product detail pages → `200` | FIXED — verified |
| 22 | Storage bucket policies | `FIXED` | HIGH | `storage.objects` | Previously any authenticated user could write to product images. | Applied migration confines client photos to `clients/<uid>/`, product writes to `products/` with admin-only `is_admin()` check, and extension allowlists. | Migration executed earlier and verified; source review | FIXED |
| 23 | Upload validation & path scoping | `FIXED` | HIGH | `api/uploads/route.js` | Client-side-only MIME checks and paths rewritten to `misc/` broke RLS scoping. | New server route authenticates via cookie, inspects magic bytes (JPEG/PNG/WebP), enforces 5 MB, derives scoped object paths, and uses service role. | 401 unauth; 401 forged header; client/admin callers updated | FIXED |
| 24 | Security headers & CSP | `FIXED` | MEDIUM | `next.config.js`, `middleware.js` | Two conflicting CSPs; the static one allowed `'unsafe-inline'` scripts. | Removed permissive static CSP; middleware emits a single per-request nonce CSP with `strict-dynamic`. GA/GTM and JSON-LD receive the nonce. | Live headers: CSP nonce, HSTS, X-Frame-Options DENY, nosniff all present | FIXED |
| 25 | SSRF & payment applicability | `NOT APPLICABLE` | INFO | Payments, outbound URLs | Payment gateway or user-controlled fetch target could be an SSRF vector. | No payment gateway or checkout code exists. Outbound fetches target fixed Supabase, Upstash (env-configured) and analytics hosts. | Source grep | NOT APPLICABLE |
| 26 | Deployment config, provider secrets, monitoring & backups | `NEEDS MANUAL ACTION` | MEDIUM | `netlify.toml`, Vercel | Hosting is stated as Vercel but a Netlify config is present; provider env vars and monitoring are outside this environment. | Reconcile the deployment target; set all non-example env vars at the provider; enable provider logs/alerts and verify automated Supabase backups before production release. | Local auth check: no Vercel/Netlify CLI credentials | NOT VERIFIED |
| 27 | SEO, performance & accessibility preservation | `PASS` | INFO | Routes, metadata | Hardening must not break public content or rankings. | Public routes, `/sitemap.xml`, `/robots.txt`, OG image and canonical defaults verified. `/skincare` still 404. No new a11y regressions; pre-existing low-severity label issues documented in Recommendations. | Live HTTP route sweep | PASS |

## Open items blocking a production release

1. **LOW — #19:** generic error messages for API failures.
2. **MEDIUM — #26:** reconcile Netlify/Vercel config and confirm provider-side env vars, monitoring and backups.

The former CRITICAL item #21 is resolved: the owner applied the column-privilege migration and post-fix probes confirmed anonymous pricing reads are denied while public catalogue reads and product detail pages continue to work.

## Limitations

- No Vercel/Netlify CLI authentication or Supabase CLI was available; provider-side configuration could not be verified from this environment.
- Dynamic live probes used the supplied local `.env.local`; no credentials are reproduced in this report.
- Dependency remediation leaves 7 moderate advisories in transitive, dev-only TypeScript-ESLint packages; they do not ship to the browser.
- This audit is a point-in-time assessment and does not claim 100% security.
