# STAGE_4_VERIFICATION_REPORT

Date: 2026-05-15
Scope: Local auth investigation (code + local runtime) and read-only Stage 4 verification (repository/config evidence only). No production deploy, no DB writes/migrations, no provider setting changes.

## 1. Local authentication diagnosis

| Flow | Status | Root cause | Evidence | Fix applied | Manual action required |
|---|---|---|---|---|---|
| Admin login (local) | NOT TESTED (no credentials) / API path PASS for validation | No confirmed code break in login API flow. Local login endpoint responds correctly (`POST /api/auth/login` with valid-origin returns 401 for invalid credentials; invalid body returns 400; missing origin blocked by middleware CSRF as 403). `signIn()`/session cookie flow is code-consistent. Most likely local causes when user reports failure: wrong credentials, missing/invalid local `.env.local` Supabase values, Supabase Auth user not confirmed/disabled, or admin user missing `clients.role='admin'` row (redirects to `/login?error=unauthorized`). | Local run on http://localhost:3010: `GET /api/auth/session` 200 `{"user":null}`; POST login (wrong creds, Origin localhost:3010) 401 `{"error":"Invalid email or password."}`; POST bad email 400; POST without Origin 403 `Invalid request origin`. Lint/build pass. | Hardened local login code: `src/lib/useAuth.js` uses `credentials:"same-origin"`, `cache:"no-store"`, safe JSON parse, email normalization; `src/app/api/auth/login/route.js` validates email format, normalizes email, rate limit 8/10min/IP, generic errors. | Use a real existing admin account; confirm `.env.local` has PRESENT valid `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` for the intended project; confirm admin exists in Supabase Auth and `public.clients.role='admin'` for that user id; confirm Supabase Auth URL settings allow localhost if using email links. Do not share passwords. |
| Client login (local) | NOT TESTED (no credentials) / API path PASS for validation | Same login endpoint used by `/login` and `/client` (`ClientLoginForm`). No separate client-auth API. Failure modes after successful Supabase auth: missing/blocked client profile row, middleware/session cookie not sent, wrong local Supabase project. | Same endpoint evidence as admin; `/login` renders 200 locally. `ClientLoginForm` posts to `/api/auth/login` and redirects to safe `next` or `/client/dashboard`. | Same fixes as above; `useRequireAuth` default redirect normalized to `/login`. | Use a real existing client account in the same Supabase project configured locally; confirm `clients` profile row exists and is readable by server-side service role; confirm password is correct and account not banned. |

### Exact request flow (inspected)
`ClientLoginForm.jsx` submit -> `useAuth.signIn()` POST `/api/auth/login` (JSON, same-origin) -> `route.js` rate-limit + validate + `createServerSupabase()` cookie adapter -> `supabase.auth.signInWithPassword()` -> cookies applied via `applyPendingCookies()` -> JSON `{data:{id,email}}` -> client `notifyAuthChange()`/`refresh()` fetches `/api/auth/session` -> router refresh/replace to safe `next`.
Protected pages: `middleware.js` checks protected prefixes (`/admin`,`/client` except `/login`,`/client`,`/client/reset`), validates Supabase session cookie, redirects to `/login?error=sign_in_required|session_expired`; for `/admin` also requires service-role role lookup `clients.role='admin'`.

### Observed local environment/config (names only, no values)
- `.env.local`: PRESENT keys = ADMIN_EMAILS, NEXT_PUBLIC_ADMIN_EMAILS, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
- `.env` / `.env.development` / `.env.development.local`: not present.
- `.env.example` requires: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SITE_URL, CRON_SECRET (plus optional GA/search/webhook/redis/rate-limit trust proxy vars).
- Missing optional-but-relevant locally: NEXT_PUBLIC_SITE_URL, CRON_SECRET, RATE_LIMIT_TRUST_PROXY, UPSTASH vars (not required for basic login).
- Code uses `NEXT_PUBLIC_SUPABASE_URL/ANON_KEY` and server fallback names; no browser exposure of service role found.

### Local cookie/session behavior (code evidence)
- Cookies are set by `@supabase/ssr` adapter (`src/lib/supabase/ssr.js`) with `httpOnly: true`, `sameSite: "lax"`, `secure: options.secure ?? process.env.NODE_ENV === "production"`, `path:"/"`. This is safe for HTTP localhost (secure false in dev) and secure in production.
- Middleware strips inbound `x-biozaz-access-token` and only forwards token from real server session.
- CSRF: middleware rejects mutating `/api/*` without allowed same-origin/authorization/cron-secret; browser login includes same-origin request (and browser Origin header). Local node test confirmed no-Origin POST is rejected 403; valid-origin POST reaches auth logic.

## 2. Test evidence

### Local development tests (this machine, uncommitted worktree)
- `npm run lint` exit 0 PASS (0 errors, 14 pre-existing warnings).
- `npm run build` exit 0 PASS (Next.js 16.1.6 Turbopack build).
- Local dev server (`next dev --port 3010`): started successfully. Evidence:
  - `GET /api/auth/session` => 200 `{"user":null}`
  - `POST /api/auth/login` with Origin `http://localhost:3010`, body wrong creds => 401 `{"error":"Invalid email or password."}`
  - `POST /api/auth/login` invalid email => 400 `{"error":"Enter a valid email and password."}`
  - `POST /api/auth/login` without Origin => 403 `{"error":"Invalid request origin."}` (expected CSRF protection)
  - `GET /login` => 200

### Live production smoke tests (https://www.biozaz.com, NOT local)
- `npm run test:smoke` PASS 15/15 on rerun. Earlier same-session attempt failed mid-run with transient `fetch failed` after 5 passes. Passed: public home, admin redirect sign_in_required, invalid cookie session_expired, anon session null, removed sdk session 404, protected pricing 401, forged internal header rejected 401, anon enquiries blocked 401, public feedback anonymous, CSRF origin required 403, valid-origin reaches validation 400, headers/CSP/HSTS/XFO/nosniff/no ACAO, sitemap canonical HTTPS 28 URLs, robots sitemap 200.

## 3. Supabase verification (read-only, no DB access used)

| Item | Status | Evidence | Owner action |
|---|---|---|---|
| `public.products.client_price` direct exposure (F-SEC-001) | ISSUE FOUND / NOT VERIFIED live | Repo migration `docs/migrations/2026-11-29-restrict-product-price-column.sql` states PREPARED - NOT YET EXECUTED and revokes anon/authenticated SELECT then grants only safe columns. App code limits public selects and protects `/api/products/price`. Live DB grants/RLS not inspected. | Run read-only SQL checks in Supabase SQL editor as owner: confirm anon/authenticated cannot select `client_price`; apply reviewed migration only after explicit approval and backup/migration record. |
| RLS/grants for clients/warranties/support_tickets/feedback/notifications/notification_settings/enquiries/admin_audit_logs | NOT VERIFIED live | SQL files define RLS/policies; cannot confirm live state. | Owner verifies policies/grants match repo migrations. |
| `admin_audit_logs.admin_id NOT NULL` vs `ON DELETE SET NULL` | ISSUE FOUND (repo schema) | `docs/supabase_setup.sql` defines `admin_id uuid not null references auth.users(id) on delete set null`. Contradiction can break delete/set-null behavior. | Owner-approved migration needed: choose either nullable FK with SET NULL or NOT NULL with RESTRICT/NO ACTION and retention policy; include rollback. |
| Storage policies | NOT VERIFIED live | `docs/migrations/2026-11-29-harden-storage-policies.sql` marked approved/executed in comments; live policies not checked. | Owner verifies bucket policies for product-images/client-photos. |
| Backups/PITR/migration history | NOT VERIFIED | No Supabase dashboard access. | Owner confirms PITR/backup schedule, restore procedure, migration history. |
| Vercel env/domain/cron/Supabase Auth URL settings | NOT VERIFIED | No Vercel/Supabase dashboard access. | Owner confirms env vars present, cron secret configured, production domain/redirect URLs, Supabase Auth Site URL/redirect URLs include https://www.biozaz.com and localhost only where intended. |

## 4. Security risk register

| ID | Severity | Description | Evidence | Impact | Recommended fix | Owner approval required |
|---|---|---|---|---|---|---|
| F-SEC-001 | High | `client_price` may be readable by anon/authenticated via direct Supabase API if migration not applied. | Prepared-not-executed migration; app mitigates by selecting safe columns and protected price endpoint. | Sensitive pricing disclosure. | Read-only verify then apply reviewed column-grant migration. | Yes (DB change) |
| F-SEC-002 | Medium | Rate limits added in code but live Upstash not configured; in-memory limits are per-instance only. | code uses Upstash when env present; env example optional. | Abuse resistance weaker on serverless/multi-instance. | Configure Upstash in production. | Yes (provider/env) |
| F-SEC-003 | Medium | Admin-user create/update/delete touches Supabase Auth and `clients` table non-atomically. | `api/admin-users` code. | Partial account/profile state on failures. | Add compensating checks/reconciliation job; document recovery. | Maybe |
| F-SEC-DB-001 | Medium | `admin_audit_logs` nullability/FK contradiction. | `docs/supabase_setup.sql`. | Audit insert/delete failures or broken integrity. | Owner-approved schema migration. | Yes |
| F-UX-001 | Medium | Remaining pages still need full UI harmonization/a11y QA. | code review. | Inconsistent UX/trust. | Continue code-only UI pass. | No for code; content/design review yes |
| F-OPS-001 | Medium | Vercel/Supabase/backup/cron settings unverified. | no access. | Release risk. | Owner checklist verification. | Yes |

## 5. Production readiness
**NOT READY FOR DEPLOYMENT**

Reasons: live DB price-column exposure not verified/fixed; provider/env/backup/cron settings unverified; admin/client local login could not be end-to-end validated with real credentials (code path validated, real accounts not tested). Lint/build passing is insufficient for release.
