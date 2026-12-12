# BIOZAZ Final Security Status (Local)

- **Date:** 2026-12-12
- **Branch/HEAD:** `audit/seo-security` @ `c3ff997`
- **Scope:** Local code inspection + local tests/build + read-only public production smoke. No SQL executed. No deploy.

## Confirmed Controls (evidence)
- **Auth/session cookies:** server-side Supabase SSR cookies (`httpOnly`, `sameSite=lax`, `secure` in prod) via `src/lib/supabase/ssr.js`.
- **Middleware trust boundary:** `src/middleware.js` strips inbound `x-biozaz-access-token`, resolves cookie session, injects token only for authenticated API requests; CSRF origin check for mutating `/api/*` browser requests (`isAllowedMutation`).
- **Protected routes:** `/admin` and `/client` guarded (exceptions `/login`, `/client`, `/client/reset`); admin role server-checked.
- **RBAC/authorization:** admin routes require `getAdminUserByRole` (`src/lib/adminAuth.js`); user-scoped routes filter by authenticated user id.
- **Rate limiting:** login burst + DB-backed throttle (`src/lib/authRateLimit.js`), per-route rate limits (`src/lib/rateLimit.js`), support tracking anti-enumeration throttling.
- **Login fail-closed:** shared store missing/error returns fail-closed throttle state (`upsertLimit` in `src/lib/authRateLimit.js`); login route returns controlled 503 when throttle unavailable (`src/app/api/auth/login/route.js`).
- **Feedback privacy:** public endpoint returns aggregate only (`src/app/api/feedback/public/route.js`, `src/lib/feedbackPrivacy.js`).
- **Uploads:** auth required, admin checks for product/admin-scope, 5MB max, JPG/PNG/WebP signature detection, scoped object paths (`src/app/api/uploads/route.js`).
- **Cron:** `CRON_SECRET` required, timing-safe compare, fails closed when missing (`src/app/api/notifications/warranty-reminders/route.js`).
- **Error handling:** `serverError()` generic responses (`src/lib/apiErrors.js`).
- **Noindex private areas:** admin/client/login layouts set noindex.

## Local Fixes Completed This Run
- `src/app/api/auth/login/route.js`: controlled 503 + Retry-After on throttle-store unavailability; record/audit failures logged but do not convert handled auth responses into 500. (Preserves fail-closed.)
- `src/lib/authRateLimit.js`: removed misleading dead `failClosedOnMissingStore`/portal plumbing and stale fallback comment; made fail-closed behavior explicit/consistent for all login contexts when shared store unavailable/error; removed unused `distinctKey`.
- `tests/authRateLimit.test.mjs`: updated to match actual fail-closed contract (no portal param).

## Security Findings (remaining)
| Severity | Finding | Status | Evidence |
|---|---|---|---|
| High (external) | P1A `supabase_admin` public default ACLs (tables/sequences) not executed | BLOCKED | CLI DB role not member of `supabase_admin`; SQL prepared but not executed. |
| Medium | Session endpoint decodes JWT payload locally without signature verification (`src/app/api/auth/session/route.js`) | ACCEPTED RISK / TRUST BOUNDARY | Middleware strips client header and injects token only after cookie session resolution for matched `/api/*` requests. Defense-in-depth signature verification would require architectural/rate-limit tradeoff. |
| Medium | CSP report-only by default; prod CSP nonce missing | BLOCKED (deploy/config) | `middleware.js`/`next.config.js` support `CSP_MODE`; prod smoke failed `production_headers`. |
| Medium | DB hardening gaps (broad grants/RLS/definer function grants) on non-product tables/sequences/functions | APPROVAL REQUIRED | Read-only audit only; no SQL executed. |
| Low | Duplicate login entrypoints `/login` and `/client` | ACCEPTED RISK | Both functional/noindex; consolidation needs UX/product decision. |
| Low | Raw `<img>` tags in a few components | ACCEPTED RISK | Pre-existing lint warnings. |

## Not Verified (no evidence)
- Authenticated RBAC/IDOR/session/logout/password-recovery against real admin+2 client accounts.
- Live Supabase RLS/grant state beyond prior reported checks (no SQL run this session).
- Production header/CSP parity after deploy.