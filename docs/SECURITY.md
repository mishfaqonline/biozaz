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
- Requests are rate limited per IP.

Set `CRON_SECRET` in the deployment environment before scheduling this endpoint. Do not commit the value.

## Portal protection

- `/admin/*` and `/client/*` are verified in middleware before page rendering.
- Admin access requires a server-side `clients.role === 'admin'` check.
- `/client/reset` remains public so password recovery links work.
- The server-visible session cookie mirrors the existing Supabase JWT. It is not `httpOnly`; migrating to `@supabase/ssr` cookie sessions is the recommended follow-up.

## Client pricing

Public product queries use a column allowlist that excludes `client_price`. The protected `/api/products/price` endpoint verifies the session and client account before returning pricing. Public HTML and JSON-LD contain no client prices.

## Enquiries

Public enquiry submissions are validated, rate limited and stored only after confirmation from Supabase. No email delivery is claimed. See `docs/ENQUIRIES.md`.

## Resolved storage controls

- The additive storage-policy migration in `docs/migrations/2026-11-29-harden-storage-policies.sql` was approved by the owner and executed on 2026-11-29.
- `product-images` writes are admin-only. `client-photos` writes are scoped to the owner's folder or the admin folder. Read policies were unchanged so existing image URLs continue to work.
- Client-side JPG/PNG/WebP and 5 MB validation lives in `src/lib/uploads.js`; storage policies remain the authoritative server-side control.

## Known items still to address

- Rate limits remain in-memory and per-process; a durable store is needed for serverless scale.
- `x-forwarded-for` is not yet validated against trusted proxies.
- CSP still permits `'unsafe-inline'` scripts/styles. GA4 domains are allowlisted only for the optional public measurement integration.
