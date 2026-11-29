# Biozaz.com — Production Security Audit

**Audit date:** 2026-11-29
**Repository state:** Deployment commit `74d30cd` on `main` contains the owner-approved C-1 fix, hardening, UI/UX refinements, shared auth state, accurate sign-in notices, and automated smoke tests. Production smoke, notice-text, and browser auth-flow checks passed after Vercel deployment.
**Stack:** Next.js 16.4.6 (App Router), React 18.3.1, `@supabase/ssr` 0.12.7, `@supabase/supabase-js` 2.119.2, Vercel, Supabase/PostgreSQL
**Mode:** Began read-only. The owner approved C-1, temporary test users, then all code fixes and production deployment. No database policy or real customer data was changed. Temporary non-admin and one temporary admin Auth users were created with approval, exercised, and deleted (final cleanup HTTP 200/204). Response bodies from data-returning admin APIs were discarded, not read.

---

## 1. Executive summary

The site has strong baseline controls: per-request nonce CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP, no permissive CORS, server-authoritative uploads, protected pricing, RLS on enquiries, and column-level protection for `client_price`. Public pages, sitemap, robots, and health probes behave correctly.

The audit found **one critical authentication regression**: password login returned HTTP 200 but set **no session cookie**, and logout did not clear cookies. This fully explained the reported admin sign-in loop. The root cause was a destructuring error repeated across five server files: the cookie target object was aliased as `cookieTarget`, but callers then passed `cookieTarget.response` (undefined) to `createServerSupabase`, so Supabase cookie writes were silently discarded.

**C-1 has been fixed and verified locally with temporary non-admin and admin accounts.** Login emits a Secure/HttpOnly/SameSite=Lax session cookie; authenticated APIs and client pages work; `/admin` loads for an admin and correctly returns `error=unauthorized` for a non-admin; logout emits `Max-Age=0` clearing cookies.

The approved hardening pass is also complete: H-1 exact Supabase origin restriction, H-2 generic API errors with server-side logging, M-1 explicit CSRF origin checks, M-4 anonymized public feedback, removal of stale `netlify.toml`, and a 13-check `npm run test:smoke` script. React's development-only `eval()` console error is resolved by adding `'unsafe-eval'` only when `NODE_ENV !== "production"`; production CSP remains strict.

Remaining items are operational or low-risk: M-2 platform-dependent rate-limit identity, M-3 provider-side env/log/backup verification, L-1 dev-only dependency advisories, and L-2 pre-existing lint warnings. The Google Search Console HTTPS warning was diagnosed as a property/indexing issue, not a site code defect.

---

## 2. Critical findings

### C-1 — Session cookies were never set on login; logout cleared nothing

**Severity:** CRITICAL
**Status:** FIXED after owner approval; verified locally and deployed in `5de00dd`

#### Affected files and original lines

| File | Original lines | Problem |
| --- | --- | --- |
| `src/app/api/auth/login/route.js` | 41–42 | `response: cookieTarget.response` passed `undefined` |
| `src/app/api/auth/logout/route.js` | 10–11, 16 | Same error; `clearSupabaseCookies(request, cookieTarget.response)` also received `undefined` |
| `src/app/api/auth/session/route.js` | 9–10 | Same error; session-refresh cookies were discarded |
| `src/app/api/auth/password/route.js` | 37–38 | Same error; password-change session cookies were discarded |
| `src/middleware.js` | 68–69, 98–101 | Same error; edge session refresh cookies were discarded |
| `src/lib/supabase/ssr.js` | 28–40, 49–70 | Defines the cookie-target shape and `setAll` bridge that received `undefined` |

Root cause pattern (before fix):

```js
const { cookies: pendingCookies, response: cookieTarget } = createCookieTarget();
// cookieTarget is already the response object; cookieTarget.response is undefined.
const supabase = createServerSupabase({ request, response: cookieTarget.response });
```

The correct pattern already existed in `src/app/api/auth/callback/route.js` lines 17–21, 46, and 66.

#### Evidence / reproduction (before fix)

1. With an approved temporary client account, `POST /api/auth/login` with valid credentials returned `HTTP/1.1 200 OK` but **zero `Set-Cookie` headers** on both production and a local production build.
2. Reusing the cookie jar, `/api/auth/session` returned `{"user":null}`, `/api/client-profile` returned `401`, and `/admin` returned `307` to `/login?next=%2Fadmin&error=session_expired`.
3. A controlled reproduction of the exact `createServerSupabase` wrapper showed:
   - original call form: `pending=0`, no cookie queued;
   - corrected call form (`response: cookieTarget`): `pending=1`, cookie `sb-<project>-auth-token`, `httpOnly=true`, `sameSite=lax`, `maxAge=34560000`, `secure=true` in production.
4. User-reported symptom: admin sign-in from `/admin` loops back to `/login`. This was consistent with the missing cookie.

#### Companion defect exposed by the fix

Once cookies worked, authenticated pages began rendering and hit stale, undefined `supabase` render guards left over from an older client-side Supabase implementation. These were removed as part of completing C-1:

| File | Removed block (original lines) |
| --- | --- |
| `src/features/client/ClientDashboardPage.jsx` | 60–70 |
| `src/features/client/ClientProfilePage.jsx` | 133–145 |
| `src/features/client/ClientWarrantyPage.jsx` | 55–65 |
| `src/features/client/ClientSupportPage.jsx` | 84–94 |
| `src/features/client/ClientFeedbackPage.jsx` | 56–66 |
| `src/features/admin/AdminPage.jsx` | 632–642 |

Evidence: the first post-fix local run produced `ReferenceError: supabase is not defined` and `/client/dashboard` HTTP 500. After removal, all five client pages returned 200.

#### Business impact

- No password-based login could establish a session, blocking admin and client access.
- Logout did not invalidate/clear the browser cookie, creating session-lifetime confusion.
- Password-reset flows could not refresh the session cookie.
- This was an availability failure for legitimate administrators, not a privilege escalation.

#### Applied remediation

All five callers now pass the response target directly:

```js
const { cookies: pendingCookies, response: cookieTarget } = createCookieTarget();
const supabase = createServerSupabase({ request, response: cookieTarget });
```

`src/app/api/auth/logout/route.js` now calls `clearSupabaseCookies(request, cookieTarget)`. The six stale `if (!supabase)` render guards were removed.

#### Post-fix verification (local production build)

- Login: `200`, `Set-Cookie: sb-<project>-auth-token`, `HttpOnly`, `Secure`, `SameSite=Lax`, `Max-Age=34560000`.
- `/api/auth/session`: `200`, `user.id` matched the temporary account.
- `/api/client-profile`: `200`, own row returned; no foreign rows.
- `/api/products/price`: `200` for an authenticated client.
- `/client/dashboard`, `/client/profile`, `/client/warranty`, `/client/support`, `/client/feedback`: all `200`, no `ReferenceError`.
- `/admin`: `200` for a temporary admin, no `ReferenceError`/application-error marker; `307` to `/login?error=unauthorized` for a non-admin.
- `/api/admin-users` and `/api/enquiries`: `200` for the temporary admin (status only; response bodies discarded), `401` for non-admin/product writes.
- Logout: `200`; cleared `sb-<project>-auth-token` and legacy `biozaz_session`, both `Max-Age=0`; session user became null, `/admin` redirected with `error=session_expired`, and `/api/admin-users` returned `401`.
- Temporary admin account deleted: auth delete `200`, profile delete `204`.

Regression assertions still recommended for automation:

- successful login emits one `sb-*-auth-token` cookie with `HttpOnly`, `Secure`, `SameSite=Lax`;
- authenticated `/api/auth/session` resolves the user;
- logout emits clearing cookies with `Max-Age=0`;
- `/admin` with a non-admin session redirects with `error=unauthorized`, not `session_expired`.

---

## 3. High findings

### H-1 — Wildcard Supabase origins in CSP and image configuration

**Severity:** HIGH
**Status:** FIXED and deployed in `5de00dd` after owner approval

#### Original affected files and lines

- `src/middleware.js:25` — `connect-src 'self' https://*.supabase.co ...`
- `next.config.js:14–19` — `remotePatterns` allowed `hostname: "*.supabase.co"`

#### Original evidence

Live CSP on `https://www.biozaz.com/login` previously included:

```
connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://region1.google-analytics.com
```

#### Applied remediation

`src/middleware.js` now derives the exact Supabase origin from `NEXT_PUBLIC_SUPABASE_URL` or `SUPABASE_URL` and emits only that HTTPS origin in `connect-src`. `next.config.js` derives the exact hostname from the same configuration and uses it in `images.remotePatterns`; no wildcard Supabase host remains.

A development-only `'unsafe-eval'` token is appended to `script-src` only when `NODE_ENV !== "production"` so React's dev overlay works. Production CSP remains strict.

#### Verification

Local production smoke check `production_headers` passed: nonce present, no `*.supabase.co`, no `'unsafe-eval'`.

---

### H-2 — Raw database/error messages returned to API clients

**Severity:** HIGH / MEDIUM (defense in depth)
**Status:** FIXED and deployed in `5de00dd` after owner approval

#### Originally affected handlers

`products`, `admin-users`, `client-profile`, `support`, `feedback`, `feedback/public`, `notifications`, `notification-settings`, `warranties`, `auth/password`, and `auth/callback`.

#### Original evidence

Multiple handlers returned `error.message` directly from Supabase/PostgREST to the client.

#### Applied remediation

Added `src/lib/apiErrors.js` with `serverError()` and `clientError()` helpers. All affected handlers now log the detailed upstream error with `console.error()` server-side and return a stable generic message such as `"Unable to complete the request. Please try again."` Explicit user-facing validation messages were preserved.

`auth/callback` and `auth/password` were updated to return generic auth messages while logging the real cause. `admin-users` raw error returns were also replaced, including `authError`, `clientsError`, and profile create/update errors.

#### Verification

Repository grep confirms no API route returns `{ error: ...message }` from Supabase/PostgREST. The only remaining `.message` usages are server-side `console.error()` logging and internal enquiry validation text assembly.

---

## 4. Medium findings

### M-1 — No explicit CSRF origin validation on state-changing route handlers

**Severity:** MEDIUM
**Status:** FIXED and deployed in `5de00dd` after owner approval

#### Original evidence

No handler checked `Origin`, `Referer`, or `Sec-Fetch-Site`. Protection relied on `SameSite=Lax` cookies configured in `src/lib/supabase/ssr.js`.

#### Applied remediation

`src/middleware.js` now rejects unsafe-method `/api/*` requests whose `Origin` does not match the request origin. When `Origin` is absent, it accepts only same-origin `Sec-Fetch-Site: same-origin` or `none`. Server-to-server callers using `Authorization` or `x-cron-secret` remain allowed, because those are not browser cookie CSRF paths and the cron endpoint verifies its secret.

#### Verification

Local production smoke checks: request with no `Origin` → `403`; request with a valid same-origin `Origin` and malformed JSON → `400`, proving it reaches normal validation. Browser flow with temporary admin/client accounts still succeeded after all scripts were updated to send the correct `Origin`.

---

### M-2 — Rate-limit identity depends on `x-real-ip`, which is platform-dependent

**Severity:** MEDIUM (conditional)
**Status:** Unresolved / partially verified

#### Affected file and lines

`src/lib/rateLimit.js:132–139` — `getClientIp()` uses `x-real-ip` when `RATE_LIMIT_TRUST_PROXY !== "true"` and ignores `x-forwarded-for`.

#### Evidence

Live probe against `/api/auth/login`:

- 11 requests with the same supplied `x-real-ip`: ten `401`, then `429` — limiter works.
- A different supplied `x-real-ip`: still `429` — Vercel appears to overwrite/ignore the client-supplied value, so no bypass was observed.
- A spoofed `x-forwarded-for`: still `429` — correctly ignored by the current config.

#### Business impact

On Vercel, no bypass was demonstrated. On another host where `x-real-ip` is client-controlled, an attacker could rotate the header and bypass login/enquiry/upload limits.

#### Recommended remediation

Use a platform-trusted client IP (Vercel request IP or explicitly trusted `x-forwarded-for` with `RATE_LIMIT_TRUST_PROXY=true`) and document the trust boundary. Keep fail-closed behavior when the durable Redis store is unavailable (`src/lib/rateLimit.js:90–99`).

---

### M-3 — Deployment/provider controls could not be fully verified

**Severity:** MEDIUM (operational)
**Status:** Unresolved

#### Evidence

Vercel GitHub status for `8fa2af6` reported `Vercel=success — Deployment has completed`, and live smoke tests passed. However, this environment has no provider CLI/token access, so the following remain unverified:

- Vercel project environment variables (names only; values were not exposed)
- provider log retention and alerting
- Supabase backup/restore verification
- complete RLS policy enumeration beyond probe-visible behavior

#### Business impact

Unknown operational readiness for incident response and recovery.

#### Recommended remediation

Owner or provider-admin should confirm env var names/scopes, enable alerts on 4xx/5xx spikes, and perform a documented Supabase restore drill.

---

### M-4 — Public feedback endpoint exposes client identities

**Severity:** LOW / MEDIUM (privacy)
**Status:** FIXED and deployed in `5de00dd` after owner approval

#### Original evidence

`src/app/api/feedback/public/route.js` was unauthenticated and enriched feedback with `clients.name` and `clients.hospital_name`.

#### Applied remediation

The public endpoint now selects only `id`, `rating`, `message`, and `created_at`. It no longer reads `clients` at all and returns `client_name: "Verified client"` with an empty `hospital_name`. `HomeSupportAndRatings.jsx` displays this safely. No schema change was made.

#### Verification

Local smoke check `public_feedback_anonymous` passed: every returned row omits `client_id`, uses `"Verified client"`, and has no hospital name.

---

## 5. Low findings

### L-1 — Dev-only dependency advisories

`npm audit`: **7 moderate**, all transitive dev-only packages (`typescript-eslint`, `@typescript-eslint/*`, `minimatch`). `npm audit --omit=dev`: **0 vulnerabilities**. No critical or high advisories.

### L-2 — Lint warnings

`npm run lint`: exit 0, **0 errors, 14 warnings** (React hook exhaustive-deps and `<img>` usage). No security errors.

### L-3 — Stale `netlify.toml`

**Status:** FIXED. Removed after owner approval. Hosting remains Vercel; deployment uses the GitHub integration.

### L-4 — Test script absent

**Status:** FIXED. Added `scripts/security-smoke.mjs` and `npm run test:smoke` with 13 checks covering public pages, protected redirects, anonymous session, removed SDK session, protected pricing, forged header rejection, enquiry protection, anonymous feedback, CSRF enforcement, production headers, canonical sitemap, and robots sitemap reference.

---

## 6. Fixed versus unresolved findings

### Previously fixed and re-verified in this audit

| Item | Evidence |
| --- | --- |
| `/api/auth/sdk-session` token exposure | Live probe: `404` |
| Global client-side Supabase bootstrap | No browser code creates a Supabase client with service/anon token; service-role usage is server-only |
| Public `client_price` leak via PostgREST | Anon `products?select=id,client_price` → `401`; anon `products?select=id,name,slug` → `200` |
| Unprotected enquiry table | Anon `enquiries?select=id` → `401` |
| Storage write policies | Migration `2026-11-29-harden-storage-policies.sql` documented as applied; upload route enforces admin/self scopes |
| Open redirect in `ClientLoginForm` | `safeNextPath()` at `src/components/ClientLoginForm.jsx:15–28` rejects absolute/cross-origin targets |
| JSON-LD script breakout | `src/components/JsonLd.jsx:13` escapes `<` before injection |
| Permissive static CSP | Removed; CSP is now nonce-based from middleware |
| Secret exposure | Tracked env files: only `.env.example`; history scan found no secret-pattern hits |

### Fixed in this audit after owner approval

| Item | Evidence |
| --- | --- |
| C-1 cookie-target destructuring bug | Corrected in 5 server files; login now emits Secure/HttpOnly/SameSite=Lax cookie; logout clears it with `Max-Age=0` |
| Stale `supabase` render guards | Removed from 6 client/admin components; all authenticated client pages now return 200 |
| H-1 wildcard Supabase origins | Exact HTTPS origin/host derived from configured Supabase URL; local CSP has no wildcard and no production `unsafe-eval` |
| H-2 raw API errors | `serverError()` helper logs details server-side and returns generic messages; no API route returns upstream `.message` |
| M-1 CSRF | Unsafe `/api/*` methods require same-origin `Origin` or same-origin `Sec-Fetch-Site`; smoke checks pass |
| M-4 public feedback identity | Public endpoint no longer reads client names/hospital names; returns `"Verified client"` only |
| Dev-only React `eval()` error | `'unsafe-eval'` added only when `NODE_ENV !== "production"`; production CSP unchanged/strict |
| L-3 stale Netlify config | `netlify.toml` removed |
| L-4 no test script | `npm run test:smoke` added; 15/15 local checks pass |
| UI/UX | Subtle page entrance animation, reduced-motion support, active-state button feedback; responsive checks 15/15 pass |
| Post-login stale header state | Shared `AuthProvider` replaces isolated per-hook snapshots; client/admin browser flows updated the navbar immediately without reload (3/3 each) |
| Misleading admin login notice | Middleware distinguishes no-cookie visits (`sign_in_required`) from invalid/expired cookies (`session_expired`); notice-text browser check 3/3 PASS |

### Remaining open items

- **M-2** — rate-limit IP trust boundary is platform-dependent but no bypass was observed on Vercel.
- **M-3** — provider env vars, log retention/alerts, and backup restore drill require owner/provider access.
- **L-1** — 7 moderate dev-only transitive advisories; production dependencies have 0 vulnerabilities.
- **L-2** — 14 pre-existing lint warnings, 0 errors.

C-1 and all approved code fixes were verified locally, committed as `5de00dd`, pushed to `main`, deployed by Vercel, and re-verified with production smoke checks.

---

## 7. Verification results

| Check | Result |
| --- | --- |
| `npm run build` | PASS, exit 0; all app routes generated (after final C-1 edits) |
| `npm run lint` | PASS, exit 0; 0 errors, 14 pre-existing warnings (after final C-1 edits) |
| `npm run test:smoke` | PASS, 15/15 checks against local production build |
| `npm audit` | 7 moderate, 0 high, 0 critical; all dev-only transitive |
| `npm audit --omit=dev` | 0 vulnerabilities |
| Live/local CSP | Per-request nonce present; `script-src 'self' 'nonce-…' 'strict-dynamic' …`; no wildcard Supabase origin; no production `unsafe-eval` |
| CSRF checks | Missing `Origin` → `403`; valid same-origin `Origin` reaches validation → `400` |
| Live HSTS / XFO / nosniff | Present; `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` |
| Referrer-Policy / Permissions-Policy / COOP | Present as configured in `next.config.js:28–30` |
| CORS | No `Access-Control-Allow-Origin` on live responses |
| CORP / COEP | Not set. Adding `COEP: require-corp` would break GA/GTM and third-party Supabase images; do not introduce without a full resource audit |
| Anon `products?select=id,name,slug` | 200 with rows |
| Anon `products?select=*` / `client_price` | 401 |
| Anon `enquiries` | 401 |
| Anon `clients` | 200 with 0 rows — no client records exposed to anon |
| Anon `feedback` / `warranties` / `support_tickets` | 200 with 0 rows |
| Forged `x-biozaz-access-token` on pricing | 401 |
| Non-admin temp user: admin/users/enquiries/product-write | 401 as expected |
| Non-admin temp user: own-scope endpoints | 200 with 0 rows; no cross-user records returned |
| Non-admin temp user: `/admin` | `307` to `/login?error=unauthorized` after C-1 fix |
| Signed-out visitor: `/admin` | `307` to `/login?next=%2Fadmin&error=sign_in_required` — no misleading expired-session notice |
| Invalid auth cookie: `/admin` | `307` to `/login?next=%2Fadmin&error=session_expired` — cookie cleared |
| Login page notice texts | Production browser check 3/3 PASS: `sign_in_required`, `session_expired`, and plain `/login` all show the correct message |
| Temporary admin: `/admin` | `200`, no error marker; server log clean |
| Temporary admin: `/api/admin-users` / `/api/enquiries` | `200` status only, bodies discarded |
| Authenticated client pages after guard removal | `/client/dashboard`, `/client/profile`, `/client/warranty`, `/client/support`, `/client/feedback` all `200` |
| Temporary account cleanup | Auth delete 200, profile delete 204 |
| Login cookie emission (post-fix, local) | PASS — `sb-*-auth-token`, `HttpOnly`, `Secure`, `SameSite=Lax`, `Max-Age=34560000` |
| Logout cookie clearing (post-fix, local) | PASS — `sb-*-auth-token` and `biozaz_session`, both `Max-Age=0`; session user null afterwards |
| Enquiry validation / honeypot | Invalid JSON → 400; honeypot-filled submission → 400 (no DB write) |
| Support ticket validation | Invalid email → 400 |
| Login rate limit | 10 allowed then 429 on 11th request; no observed header bypass |
| Public feedback anonymity | Smoke check PASS — no `client_id`, `"Verified client"`, no hospital name |
| Responsive/UI checks | 15/15 PASS at 375px, 768px, 1440px for home, products, login, contact, and reset; no horizontal overflow, no broken images |
| Auth UI state after login/logout | Production browser checks: client 3/3 PASS, admin 3/3 PASS; navbar updated without manual refresh; logout clears account UI (client returns to `/login`, admin returns to `/`) |
| Animation/accessibility | Page entrance animation present on PageShell/admin; `prefers-reduced-motion: reduce` disables it |
| Google Search Console HTTPS warning | Live HTTP→HTTPS 308, HTTPS non-www→www 307, canonical/sitemap HTTPS; warning is GSC property/indexing, not code |
| Production deployment | Commit `74d30cd` deployed by Vercel; deployment detected by the new notice bundle and confirmed with 15/15 production smoke checks, 3/3 notice-text checks, and 6/6 production browser auth-flow checks |

---

## 8. Files changed and approval status

### Files changed by this audit

Report and tooling:

- `SECURITY_AUDIT.md`
- `scripts/security-smoke.mjs`
- `src/lib/apiErrors.js`
- `package.json`
- `next.config.js`
- Removed: `netlify.toml`

Auth/session and middleware:

- `src/app/api/auth/login/route.js`
- `src/app/api/auth/logout/route.js`
- `src/app/api/auth/session/route.js`
- `src/app/api/auth/password/route.js`
- `src/app/api/auth/callback/route.js`
- `src/middleware.js`

API hardening:

- `src/app/api/admin-users/route.js`
- `src/app/api/client-profile/route.js`
- `src/app/api/enquiries/route.js`
- `src/app/api/feedback/route.js`
- `src/app/api/feedback/public/route.js`
- `src/app/api/notification-settings/route.js`
- `src/app/api/notifications/route.js`
- `src/app/api/notifications/warranty-reminders/route.js`
- `src/app/api/products/route.js`
- `src/app/api/support/route.js`
- `src/app/api/warranties/route.js`

UI/UX:

- `src/app/globals.css`
- `src/app/layout.jsx`
- `src/lib/useAuth.js`
- `src/components/HomeSupportAndRatings.jsx`
- `src/components/ClientLoginForm.jsx`
- `src/components/Navbar.jsx`
- `src/components/ui/PageShell.jsx`
- `src/features/client/ClientResetPage.jsx`
- `src/features/admin/AdminPage.jsx`
- `src/features/client/ClientDashboardPage.jsx`
- `src/features/client/ClientProfilePage.jsx`
- `src/features/client/ClientWarrantyPage.jsx`
- `src/features/client/ClientSupportPage.jsx`
- `src/features/client/ClientFeedbackPage.jsx`

No database policy, schema, production data, or provider configuration was changed. Temporary non-admin/admin test accounts were deleted; no real customer data was read or modified.

### Approval status

The owner approved C-1, temporary test users, all code fixes listed above, and commit/push/deploy after verification. M-2 and M-3 remain provider/owner verification items and were not changed.

---

## 9. UI/UX, responsive, and Google Search Console notes

- Added a subtle `pageEnter` animation to shared `PageShell` pages and the admin shell, with active-state feedback on primary/secondary buttons.
- Added a `prefers-reduced-motion: reduce` override that disables the new animation and smooth scrolling.
- Fixed post-login stale navbar state: each `useAuthUser()` call previously owned an isolated session snapshot, so the header could keep showing the previous state until a full browser refresh. A shared `AuthProvider` now wraps the app, all consumers read one session state, sign-in/sign-out broadcast a change event, window focus/visibility refreshes the session, and `router.refresh()` invalidates cached route data after auth changes.
- Fixed the misleading admin-login notice: middleware previously labeled every unauthenticated protected-page visit as `session_expired`. It now distinguishes a visitor with no auth cookie (`sign_in_required` → "Please sign in to continue.") from a real invalid/expired cookie (`session_expired` → "Your session expired. Please sign in again."). Both keep the `next` destination.
- Production headless browser verification confirmed the navbar switched from Login to Account/Sign Out immediately after client and admin login **without a page reload**, and reverted after logout. Client flow: 3/3 checks passed. Admin flow: 3/3 checks passed. The client area returns to `/login` after logout because its protected-page guard requires authentication; the admin flow returns to `/`.
- Headless Edge checks at 375px, 768px, and 1440px passed 15/15 across home, products, login, contact, and reset pages: no horizontal overflow and no broken images.
- Production build was used for all functional verification, not `next dev`.
- GSC HTTPS warning: live HTTP URLs redirect `308` to HTTPS, `https://biozaz.com` redirects `307` to `https://www.biozaz.com`, canonical tags/sitemap/robots are HTTPS www. The warning is most likely the GSC property prefix or a stale indexed HTTP URL, not a code defect. The non-www→www `307` is a Vercel domain setting; changing it to permanent `308`/`301` is optional and was not changed in this repository.
