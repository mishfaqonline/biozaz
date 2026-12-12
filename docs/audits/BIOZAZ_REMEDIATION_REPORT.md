# BIOZAZ Remediation Report (Local)

**Date:** 2026-12-12  
**Branch:** `audit/seo-security`  
**HEAD:** `c3ff997` (no new commits by agent)

## Changes Made (agent, local only)

| Severity | Status | File | Root cause | Fix |
|---|---|---|---|---|
| High | FIXED | `src/app/api/auth/login/route.js` | Fail-closed auth rate-limit store functions (`getLoginThrottle`/record functions) throw when shared store unavailable, but login route did not handle them; could produce unhandled 500 and inconsistent behavior. | Return controlled `503` + `Retry-After` when throttle store unavailable (preserves fail-closed). Catch record/audit write failures to avoid turning handled auth responses into 500; log server-side only. |

## Existing Owner/Previous Changes Preserved
- Commits observed during session (not created by agent): `2bf32e1 seo`, `c3ff997 bingwebmaster`.
- Agent did not revert or overwrite these.

## Validation Performed
- `npm run lint` — PASS (0 errors, 8 warnings; pre-existing)
- `npm run test:admin-users` — PASS (15/15)
- `npm run test:feedback-privacy` — PASS (4/4)
- `npm run test:support-warranty` — PASS (11/11)
- `node --experimental-default-type=module --test tests/authRateLimit.test.mjs` — PASS (4/4)
- `npm run build` — PASS
- `npm run test:smoke` (default prod URL, read-only) — 14/15 PASS, 1 FAIL (`production_headers` CSP nonce missing on prod)

## Not Changed (intentional)
- No DB migrations executed.
- No Vercel/DNS/env changes.
- No commit/push/deploy.
- No dependency upgrades / `npm audit fix`.
- No TypeScript/framework migration.

## Remaining Important Findings (not safely fixed in this run)
- Auth rate-limit API contract confusion: `getLoginThrottle` does not receive portal; failClosedOnMissingStore param unused in `upsertLimit` (behavior currently fail-closed on missing store; needs careful refactor + tests). (`src/lib/authRateLimit.js`, `src/app/api/auth/login/route.js`)
- Session endpoint decodes JWT payload locally (trusts middleware boundary). (`src/app/api/auth/session/route.js`)
- CSP report-only default; enforce-mode needs staged verification.
- Duplicate login entrypoints (`/login` and `/client`).
- Raw `<img>` tags in some components (warnings/perf).
- Prod behind local code / domain redirect temp (307) on apex.