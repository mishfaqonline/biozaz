# CSP Rollout

Current state: CSP is **report-only** by default (`Content-Security-Policy-Report-Only`).
Enforcement is controlled by `CSP_ENFORCE=1`.

## How it works
- `src/middleware.js` builds the CSP and sets either report-only or enforcing header.
- Violations are POSTed to `/api/csp-report` (rate-limited, bounded logging, no PII).
- Nonce-based script/style policy is already in place.

## Rollout steps
1. Deploy with report-only (default). Confirm pages work normally.
2. Monitor `[csp-report]` logs in Vercel/hosting logs for 7-14 days.
3. Fix legitimate violations (missing sources, inline scripts without nonce).
4. Set `CSP_ENFORCE=1` in production environment variables.
5. Keep report-uri active; monitor after enforcement.
6. Rollback: unset `CSP_ENFORCE` or set to `0`.

## Notes
- Do not add `unsafe-inline` to script-src.
- Any new third-party script must be reviewed and added explicitly.
