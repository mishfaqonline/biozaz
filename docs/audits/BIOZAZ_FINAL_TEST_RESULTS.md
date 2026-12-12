# BIOZAZ Final Test Results (Local)

- **Date:** 2026-12-12
- **Branch/HEAD:** `audit/seo-security` @ `c3ff997`
- **Node/npm:** v22.21.0 / 10.9.4

## Commands Run

| Command | Exit | Result | Notes |
|---|---:|---|---|
| `npm run lint` | 0 | PASS | 0 errors, 8 pre-existing warnings (`no-img-element` in ProductModal/ProductQrCode; react-hooks/exhaustive-deps in client feature pages). |
| `npm run test:admin-users` | 0 | PASS | 15/15 pass. |
| `npm run test:feedback-privacy` | 0 | PASS | 4/4 pass. |
| `npm run test:support-warranty` | 0 | PASS | 11/11 pass. |
| `node --experimental-default-type=module --test tests/authRateLimit.test.mjs` | 0 | PASS | 4/4 pass (fail-closed store-unavailable behavior + delay). |
| `npm run build` | 0 | PASS | Next.js 16.1.6 (Turbopack) production build completed. |
| `npm audit --omit=dev` | 0 | PASS | 0 vulnerabilities. |
| `npm audit` | 1 | INFO (dev toolchain) | 8 vulnerabilities reported (7 moderate, 1 critical) in eslint/typescript-eslint dev dependency chain. No `npm audit fix` run. |
| `npm run test:smoke` | 1 | PARTIAL (read-only prod HTTP) | Default target `https://www.biozaz.com`. 15 checks: 14 pass, 1 fail (`production_headers` - CSP nonce missing on prod). Read-only; no auth/data mutation. |

## Read-Only Production HTTP Checks
| Check | Result |
|---|---|
| `GET https://www.biozaz.com/products/canon-aplio-go-ultrasound` (no redirect follow) | 301, `Location: /products/canon-aplio-go` |
| `GET https://biozaz.com/` (no redirect follow) | 307, `Location: https://www.biozaz.com/` (temporary) |

## Not Run / Blocked
- Authenticated RBAC/IDOR/session/logout/password-recovery smoke (requires authorized admin + 2 client test accounts).
- Browser Lighthouse/Core Web Vitals measurement.
- Live DB verification SQL (no production SQL executed).
- Staging tests (owner decision: no staging).