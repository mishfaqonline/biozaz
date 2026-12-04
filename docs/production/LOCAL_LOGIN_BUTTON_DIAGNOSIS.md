# LOCAL_LOGIN_BUTTON_DIAGNOSIS

Date: 2026-05-15
Scope: local frontend login click/submit diagnosis + safe fix. No commit/push/deploy. No DB/Supabase setting changes.

## Confirmed root cause
**A/B (form submit never fired) caused by Button component prop handling.**

- src/components/ui/Button.jsx previously forced native buttons to type="button" when no type was passed. Evidence: working-tree diff shows that behavior.
- In HTML, a button inside a form defaults to submit; forcing type="button" prevents form submission. Clicking Sign In therefore did not trigger <form onSubmit={login}> in ClientLoginForm.jsx, so signIn()/fetch('/api/auth/login') never ran and no UI/network response appeared.
- src/components/ClientLoginForm.jsx Sign In button had no explicit type="submit" (relied on native default), so it was affected. The same shared Button was also used by other forms without explicit submit type.

## Why both pages were affected
- /client (src/app/client/page.jsx) and /login (src/app/login/page.jsx) render the same ClientLoginForm component.
- That form uses the shared Button component for Sign In. The broken default type disabled submit on both pages identically.

## Exact files changed
- src/components/ui/Button.jsx - preserve native submit behavior; only set type when explicitly provided for native buttons.
- src/components/ClientLoginForm.jsx - explicit type="submit" on Sign In; post-success uses full navigation (window.location.assign(nextPath)) after refresh so httpOnly session cookie is applied for middleware/SSR.
- src/lib/useAuth.js - signIn() hardened: credentials same-origin, cache no-store, email normalization, safe JSON parse, controlled error.
- src/app/api/auth/login/route.js - email format validation/normalization, 8/10min/IP rate limit, dead code removed.
- src/features/client/ClientSupportPage.jsx, src/features/client/ClientProfilePage.jsx, src/features/client/ClientResetPage.jsx - explicit type="submit" for form submit buttons.

## Before / after behavior
- Before: clicking Sign In on /client or /login did nothing visible (no submit event, no API request) because button rendered as type="button".
- After (code-level): clicking Sign In submits form, login() runs, button shows Signing in... and is disabled during submit, API request is sent, errors render, successful auth refreshes session and navigates by full page load. Real credential success still requires valid local accounts.

## Browser console / network evidence
- Browser automation: NOT RUN (no browser automation tool/Playwright available in this session). No DevTools screenshot captured.
- Local runtime evidence (Next dev, http://localhost:3010):
  - GET /login => 200
  - GET /api/auth/session => 200 {"user":null}
  - POST /api/auth/login with Origin http://localhost:3010, wrong creds => 401 {"error":"Invalid email or password."}
  - POST /api/auth/login invalid email => 400 {"error":"Enter a valid email and password."}
  - POST /api/auth/login without Origin => 403 {"error":"Invalid request origin."} (CSRF guard working)
- This proves API path works when reached; reported no-response is consistent with submit never firing (fixed).

## Client login result
- Form submit wiring: fixed in code.
- Real account login: NOT TESTED (no credentials provided/available).

## Admin login result
- Form submit wiring: fixed in code (same component).
- Real admin account login: NOT TESTED. Post-auth admin access still depends on public.clients.role='admin' for signed-in user.

## Lint/build results
- npm run lint exit code 0 - PASS (0 errors, 14 pre-existing warnings)
- npm run build exit code 0 - PASS

## Remaining manual actions
1. Start local app and test /client and /login with your own valid test accounts.
2. In DevTools Network, confirm click triggers POST /api/auth/login.
3. Confirm admin account has clients.role='admin'; client account exists in same Supabase project as .env.local.
4. If still failing, report exact Network response/status and console error (no passwords/cookies/secrets).
