# BIOZAZ Manual RBAC / IDOR / Session QA Checklist

**Safety:** Run only against local dev or an explicitly approved preview/staging URL. Do not run against production. Do not create real customer data.

## Preconditions
- Test users (authorized): 1 admin, 2 client users (Client A, Client B).
- Known test records owned by Client A and Client B (warranty/support/feedback/notification).
- Browser devtools + clean session.

## 1. Admin vs Client route access
- [ ] Logged out: `/admin` redirects to `/login?error=sign_in_required&next=...`
- [ ] Logged out: `/client/dashboard` redirects to `/login`.
- [ ] Client A logged in: `/admin` denied/redirected (no admin data).
- [ ] Admin logged in: `/admin` loads; admin APIs return data.

## 2. IDOR (Client A vs Client B)
- [ ] Client A can list only own support tickets (`GET /api/support`).
- [ ] Client A can list only own warranties (`GET /api/warranties`).
- [ ] Client A can list only own feedback (`GET /api/feedback`).
- [ ] Client A cannot read/modify Client B profile by ID (no endpoint should accept foreign id).
- [ ] Client A cannot access admin endpoints (`/api/admin-users`, admin product mutations, warranty admin mutations) -> 401/403.
- [ ] Tamper ticket/support IDs in requests: server returns not found/unauthorized, no data leak.

## 3. Session / logout invalidation
- [ ] After logout, protected pages redirect to login.
- [ ] After logout, `/api/auth/session` returns 401 + `{ "user": null }` (fail-closed).
- [ ] Reusing old cookies after logout does not restore access.
- [ ] Session fixation: login issues new session; old anonymous session not elevated.

## 4. Password recovery
- [ ] Request recovery for valid account; generic response (no account enumeration).
- [ ] Recovery link opens reset flow; invalid/expired token fails safely.
- [ ] After password reset, old session invalidated (verify).

## 5. Login rate-limit behavior
- [ ] Repeated bad credentials trigger generic error (no user enumeration).
- [ ] When throttle store unavailable, login returns controlled 503 with `Retry-After: 60` (fail-closed) and no internal error details.
- [ ] CAPTCHA/turnstile path (if configured) fails closed on verification error.

## 6. CSRF / header spoofing
- [ ] Cross-origin POST to `/api/auth/login` without valid origin blocked (403).
- [ ] Spoofed `x-biozaz-access-token` header from browser is ignored by middleware.

## Evidence to capture
- Request/response status, redacted body, timestamp, test account role (no secrets).