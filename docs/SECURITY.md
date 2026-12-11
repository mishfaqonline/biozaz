# Security notes

## Secret handling

- `.env.local`, `.env`, `.env.*`, `*.pem`, `*.key` and `*.pfx` are ignored by Git. Only `.env.example` is tracked.
- No secret values are stored in documentation, source code or the changelog.
- The Supabase service-role key is used only in server-side modules and API routes.

## Warranty reminder cron

`POST /api/notifications/warranty-reminders` now fails closed:

- If `CRON_SECRET` is missing, the endpoint returns HTTP 503 and performs no database work.
- If the supplied `x-cron-secret` or Bearer token does not match, it returns HTTP 401.
- Comparison uses a constant-time check.
- Requests are rate limited per validated client IP.

Set `CRON_SECRET` in the deployment environment before scheduling this endpoint. Do not commit the value.

## Portal protection

- `/admin/*` and authenticated `/client/*` pages are verified in middleware before page rendering.
- Admin access requires a server-side `clients.role === 'admin'` check.
- The `/client` sign-in page and `/client/reset` remain public so login and password recovery links work.
- Sessions are now managed by `@supabase/ssr` in `httpOnly`, `SameSite=Lax` cookies. Browser JavaScript no longer reads or writes the auth cookie, and the old JavaScript-set `biozaz_session` mirror is cleared on sign-out and failed verification.
- Middleware validates the cookie with Supabase on protected pages and forwards the access token to route handlers through an internal `x-biozaz-access-token` request header. APIs keep their server-side authorization checks.
- Browser storage uploads go through `POST /api/uploads`, which validates the authenticated user, file type, size and destination on the server. No Supabase token is delivered to browser JavaScript for uploads, and no token is persisted in `localStorage`.

## Client pricing

Public product queries use a column allowlist that excludes `client_price`. The protected `/api/products/price` endpoint verifies the session and client account before returning pricing. Public HTML and JSON-LD contain no client prices.

## Enquiries

Public enquiry submissions are validated, rate limited and stored only after confirmation from Supabase. No email delivery is claimed. See `docs/ENQUIRIES.md`.

## Public feedback

- `/api/feedback/public` returns only an anonymous aggregate: `averageRating` and `count`. It never returns free-text messages, names, email addresses, hospital names, client IDs, ticket IDs or other internal fields.
- The endpoint remains rate limited, and empty or invalid ratings produce `{ averageRating: null, count: 0 }`.
- Free-text feedback stays private. It is available to authenticated administrators through the protected `/api/feedback` route, and clients can only read their own records.
- There is no verified consent, moderation or publication-approval record in the database schema. Public testimonial publication requires a future verified consent and moderation process.
- No database migration has been performed for this change.

## Resolved storage controls

- The additive storage-policy migration in `docs/migrations/2026-11-29-harden-storage-policies.sql` was approved by the owner and executed on 2026-11-29.
- `product-images` writes are admin-only. `client-photos` writes are scoped to the owner's folder or the admin folder. Read policies were unchanged so existing image URLs continue to work.
- Client-side JPG/PNG/WebP and 5 MB checks in `src/lib/uploads.js` provide fast feedback only; `POST /api/uploads` re-checks bytes and size server-side and storage policies remain the authoritative control.

## Rate limiting

- All public and authenticated API rate limits now use the shared `src/lib/rateLimit.js` module.
- If `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured, counters are durable Redis keys with expiry. A store failure fails closed rather than granting unlimited access.
- Without Redis credentials, a process-local fallback remains for development and single-instance deployments. This must be configured with Redis before a multi-instance/serverless deployment.
- `x-forwarded-for` is only trusted when `RATE_LIMIT_TRUST_PROXY=true`. Otherwise requests fall back to `x-real-ip` or a conservative shared key.

## Content Security Policy

- CSP is generated per request in middleware with a fresh nonce instead of the previous static `'unsafe-inline'` header.
- Next.js scripts/styles and JSON-LD blocks use the nonce; inline style attributes remain allowed via `style-src-attr 'unsafe-inline'`.
- GA4 domains are allowlisted only for the optional public measurement integration.

## Known items still to address

- Durable rate limiting is only active when Upstash credentials are configured; no credentials are stored in this repository.
- Next.js reports that the `middleware` filename convention is deprecated in favour of `proxy`; behaviour is unchanged and can be renamed in a later framework cleanup.
