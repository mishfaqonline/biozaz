# Security Runbook (Biozaz)

Status: draft runbook for owner review. No secrets included.

## Scope
- Next.js App Router on Vercel
- Supabase Auth + Postgres (RLS)
- Public site + protected `/client/*` and `/admin/*`

## Login abuse hardening (current code)
- Sign-in is server-side via `POST /api/auth/login` (Supabase SSR; httpOnly cookies).
- Generic error response for invalid credentials/blocked/captcha failures: `Invalid email or password.`
- Rate limits (hashed identifiers only): IP+email failure window, account failure window, per-IP attempt window, distinct-email-per-IP burst guard, progressive delay on repeated failures.
- Turnstile verification is required after account-failure threshold when Turnstile is configured.
- Auth audit events are written to `public.auth_audit_logs` (hashed identifiers; no passwords/tokens/plain email/IP).

## Required env vars (names only)
- Public: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (optional, enables login challenge)
- Server: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY` (optional), `AUTH_RATE_LIMIT_SECRET` (recommended; dedicated HMAC secret for hashing identifiers), `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (optional), `CRON_SECRET` (if used)

## Manual Supabase dashboard actions (owner)
- Enable/confirm Auth protections (bot/captcha/rate limits as available in Supabase Auth settings).
- Require MFA (TOTP) for admin accounts.
- Disable public sign-ups if not used.
- Confirm email confirmation policy and recovery settings.
- Confirm session lifetime/JWT settings appropriate for admin users.
- Run read-only audit SQL: `docs/production/sql/01_read_only_security_audit.sql`.
- Apply prepared migrations on staging first, then production after verification:
  - `docs/migrations/2026-12-11-auth-rate-limits.sql`
  - `docs/migrations/2026-12-11-auth-audit-logs.sql`
  - Review/approve existing: `docs/migrations/2026-11-29-restrict-product-price-column.sql` (still prepared/not executed)

## Manual Vercel actions (owner)
- Confirm canonical host and single-hop redirects (HTTP and non-www to `https://www.biozaz.com` or chosen canonical; pick one and keep consistent).
- Confirm required env vars are set for Production/Preview as intended.
- Confirm cron secret only if cron route is enabled.

## Unlock / reset login rate limit (owner/admin SQL)
Run only with owner approval. Prefer staging validation first.

1. Compute key hash offline using the same server secret (`AUTH_RATE_LIMIT_SECRET` or configured fallback) and normalized identifier.
2. Inspect:
```sql
select scope, key_hash, attempt_count, blocked_until, window_start, updated_at
from public.auth_rate_limits
where key_hash = '<HASH>'
order by updated_at desc;
```
3. Unlock by hash:
```sql
select public.admin_unlock_login('<HASH>');
```
4. Record reason/ticket in admin ops log (do not store raw email/IP).

## Incident checks
- Check Vercel logs for 401/429 spikes on `/api/auth/login`.
- Check `public.auth_audit_logs` counts by `event_type` and time window.
- Confirm no secret values were logged.
- If abuse persists: tighten thresholds, enable Turnstile keys, block offending IP ranges at edge/WAF (owner action).

## CSP / HSTS rollout (Phase B)
- CSP is now **report-only by default** (`Content-Security-Policy-Report-Only`) for safe preview/staging rollout.
- Set `CSP_MODE=enforce` (environment variable) in production only after verifying no required resources are blocked in browser console.
- HSTS keeps `preload` (owner-approved). Risk: preload is difficult to roll back and requires HTTPS on all subdomains.
- HSTS rollback: remove `preload` and/or `includeSubDomains`, lower `max-age` (e.g. `300`) for recovery, redeploy, then request preload removal only if the domain was submitted to preload lists.

## Known gaps / TODO
- No public forgot-password email endpoint currently implemented; add throttled reset flow if/when added.
- Distinct-email-per-IP counting is best-effort in memory unless promoted to durable storage schema.
- Login limiter: when DB limiter store is unavailable/missing, **admin login fails closed** (generic error + log). Client login may use stricter in-memory fallback (process-local; weaker than shared DB).
- Run dependency updates for dev-tooling audit findings in a separate reviewed change.