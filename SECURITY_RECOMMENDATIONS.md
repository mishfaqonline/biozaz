# Security Recommendations

Prioritized actions. Nothing here has been applied to production without owner approval.

## P0 — Apply before any production deployment

### 1. Close the anonymous `client_price` read (CRITICAL, currently open)

The public Supabase anon key can read `client_price` directly from `public.products`, bypassing the protected `/api/products/price` endpoint. The application never needs anon access to that column.

**Action:** with owner authorization, run `docs/migrations/2026-11-29-restrict-product-price-column.sql` in the Supabase SQL Editor. It revokes table-level `SELECT` for `anon` and `authenticated` and grants `SELECT` only on the 13 public catalogue columns. The service role keeps full access, so public product pages, sitemap, admin APIs and the pricing endpoint continue to work.

**Verification after applying:**

- `GET /rest/v1/products?select=id,client_price&limit=1` with anon key → `401`/`403`
- `GET /rest/v1/products?select=id,name,slug&limit=1` with anon key → `200` with rows
- `GET /api/products/price?id=<id>` with a real session → unchanged
- Public `/products` and `/products/<slug>` pages still render.

### 2. Keep `main` untouched until the above is verified

`main` and `origin/main` remain at `861600c`. The security work lives on `biozaz-transformation`. Do not merge until the P0 migration is applied and re-probed.

## P1 — Complete before or immediately after release

1. **Generic API errors.** Several route handlers return raw `error.message` from Supabase. Replace with stable client messages and log details server-side to avoid schema/internal disclosure.
2. **Origin validation.** Cookies are `SameSite=Lax` and there is no permissive CORS, which mitigates CSRF. Add an `Origin`/`Sec-Fetch-Site` check on cookie-authenticated state-changing routes as defence in depth, allowing requests with no `Origin` header for non-browser callers.
3. **Reconcile deployment target.** Hosting is stated as Vercel, but `netlify.toml` is present. Remove or clearly document the unused config so environment/header settings are not ambiguous. Confirm the nonce CSP is emitted by the active proxy/middleware on the deployed platform.
4. **Provider secrets.** Set every variable from `.env.example` at the provider (especially `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, and `UPSTASH_*` if durable rate limiting is desired). Never commit them.
5. **Monitoring and backups.** Enable provider logs/alerts for 5xx rates and audit-log anomalies; confirm automated Supabase backups and a tested restore path.

## P2 — Hardening backlog

1. **Replace remaining moderate advisories.** 7 moderate advisories remain in transitive dev-only TypeScript-ESLint packages. Re-run `npm audit fix` after upstream releases; they do not ship to browsers.
2. **Server-side `photo_url` validation.** Profile updates accept any string and render it into `<img src>`. React escapes markup and CSP blocks `javascript:`, but restricting to same-origin/Supabase HTTPS URLs would prevent arbitrary remote tracking pixels.
3. **Pre-existing accessibility items.** Admin login inputs lack labels, the profile file input has an unassociated label, pagination buttons lack context, and the unread notification count is not announced. These are not security regressions but should be fixed for quality.
4. **CSP style elements.** The nonce CSP has `style-src-attr 'unsafe-inline'` but no inline-style fallback for `<style>` elements. If a future dependency emits one, add a nonce or an explicit exception.
5. **Rate-limit durability.** Without `UPSTASH_REDIS_REST_*`, limits are per-process. Configure Upstash before scaling to multiple instances.
6. **Dependency update cadence.** Schedule monthly `npm audit` reviews and avoid major framework upgrades (e.g. React 19, Tailwind 4, ESLint 10) without a full regression pass.

## Explicit non-goals (do not do these)

- Do not commit `.env.local`, service-role keys or webhook URLs.
- Do not rewrite git history.
- Do not delete database records, users, uploads or buckets to "clean up" findings.
- Do not change canonical URLs, sitemap/robots output or SEO metadata as part of security work.
- Do not deploy to production without explicit owner approval.
