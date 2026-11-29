# Security Fixes Applied

All changes below are on `biozaz-transformation`. `main` and `origin/main` remain at `861600c`. No database or provider changes were made without authorization.

## 1. Token exposure to browser JavaScript (CRITICAL)

**Before:** `GET /api/auth/sdk-session` returned `session.access_token` and `session.refresh_token` to any authenticated page load. `SupabaseClientBootstrap`, mounted in the root layout, called it and installed the tokens into the browser SDK solely to enable storage uploads.

**After:**
- Removed `src/app/api/auth/sdk-session/route.js`.
- Removed `src/components/SupabaseClientBootstrap.jsx` and its root-layout mount.
- Added server-authoritative `src/app/api/uploads/route.js`; the browser never receives a Supabase token.
- Verified `/api/auth/sdk-session` → `404` and zero remaining callers.

## 2. Middleware regression and internal-header trust (CRITICAL / HIGH)

**Before:** The in-flight auth refactor required a session for every non-API path, so `/`, all marketing pages and `/login` returned `307`. It also accepted a client-supplied `x-biozaz-access-token` header.

**After (`src/middleware.js`):**
- Public paths are explicitly allowed; only `/admin` and `/client` (except `/client/reset`) require a session.
- Any incoming `x-biozaz-access-token` is deleted before processing. The header is set only after `supabase.auth.getSession()` succeeds.
- Admin role is checked at the edge with a service-role lookup.
- Verified: public pages `200`, `/admin` and `/client/dashboard` `307`, forged header → `401`.

## 3. Server-authoritative uploads (HIGH)

**Before:** `validateImageFile` trusted `file.type`, derived extensions from MIME, and `buildImagePath` rewrote `clients/<uid>/…` to `misc/…`, which conflicted with storage RLS. Validation was client-side only.

**After:**
- `src/lib/uploads.js` now exposes `uploadImage()` which posts multipart data to `/api/uploads`.
- `src/app/api/uploads/route.js`:
  - authenticates the cookie session via the internal header;
  - allows only `product-images` and `client-photos` buckets;
  - requires admin role for product images and admin-scoped client photos;
  - inspects magic bytes for JPEG/PNG/WebP, enforces 1 byte–5 MB, ignores client MIME;
  - generates `products/<uuid>.<ext>`, `clients/admin/<uuid>.<ext>` or `clients/<uid>/<uuid>.<ext>` paths;
  - uploads with the service role and returns only the public URL.
- `ClientProfilePage.jsx` and `AdminPage.jsx` call the new helper.
- Verified unauthenticated and forged-header uploads → `401`.

## 4. JSON-LD script breakout (MEDIUM)

`src/components/JsonLd.jsx` now replaces `<` with `\u003c` in the serialized JSON, preventing DB-sourced text from closing the `<script>` element. Verified with a `</script><script>alert(1)</script>` payload.

## 5. Open redirect via `next` parameter (MEDIUM)

`src/components/ClientLoginForm.jsx` now resolves `next` against `window.location.origin` and rejects any cross-origin or control-character value. Verified: `/\evil.test`, `//evil.test` and absolute URLs fall back to `/client/dashboard`; legitimate relative paths are preserved.

## 6. Conflicting CSP (MEDIUM)

Removed the permissive static `Content-Security-Policy` from `next.config.js`. `src/middleware.js` remains the single source of a per-request nonce CSP. GA/GTM scripts and JSON-LD receive `x-nonce`; inline style attributes are covered by `style-src-attr 'unsafe-inline'`. Verified nonce header present on live responses.

## 7. Dependency vulnerabilities (CRITICAL)

`npm audit fix` applied in-range updates from the lockfile (`next` 16.1.6→16.4.6, `jspdf` 4.1.0→4.2.1 plus transitive patches).

- Before: 20 advisories — 2 critical, 11 high, 6 moderate, 1 low.
- After: 7 moderate, all transitive dev-only TypeScript-ESLint packages; 0 critical/high.
- `package.json` ranges were not changed. `npm run lint` and `npm run build` both pass after remediation.

## 8. Authentication cookie hardening (HIGH)

Auth sessions now use `@supabase/ssr` cookies with `httpOnly`, `Secure` in production, `SameSite=Lax` and `path=/`. Legacy `src/lib/sessionCookie.js` and `src/components/SessionCookieSync.jsx` were removed as part of the refactor.

## 9. Anonymous `client_price` read (CRITICAL)

**Before:** `GET /rest/v1/products?select=id,client_price` with the public anon key returned private pricing, bypassing the protected `/api/products/price` endpoint.

**After:** The owner approved and executed `docs/migrations/2026-11-29-restrict-product-price-column.sql` in the Supabase SQL Editor ("Success. No rows returned"). Table-level `SELECT` was revoked from `anon` and `authenticated`, and `SELECT` was granted only on the 13 public catalogue columns. The service role keeps full access.

**Verified:** anon `select=id,client_price` → `401`; anon `select=*` → `401`; anon `select=id,name,slug` → `200` with rows; three real product detail pages → `200`; `/api/products/price` unauthenticated → `401`. No rows, users, files or buckets were changed.
