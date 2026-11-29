# Security Deployment Checklist

Use this before promoting `biozaz-transformation` to `main` or deploying to production. Every unchecked item must be resolved or explicitly accepted by the owner.

## Repository / branch

- [x] `main` and `origin/main` verified at `861600c` (unchanged).
- [x] Security work isolated on `biozaz-transformation`.
- [x] No `.env*` file other than `.env.example` tracked in git.
- [x] Git history scan found no committed secrets.
- [x] Five security reports present at the repository root.
- [x] Preview deployment reviewed and approved by owner.
- [x] Explicit owner authorization obtained before merging to `main`.

## Code and dependencies

- [x] `npm audit`: 0 critical / 0 high; 7 moderate dev-only transitive advisories accepted.
- [x] `npm run lint`: 0 errors.
- [x] `npm run build`: PASS after dependency remediation.
- [x] No `npm test` script exists (not applicable).
- [x] Token-exposing `/api/auth/sdk-session` removed; no browser JS receives Supabase tokens.
- [x] Internal access-token header cannot be supplied by a browser.
- [x] Uploads validated server-side with magic-byte inspection and scoped object paths.
- [x] Single nonce-based CSP emitted by middleware; permissive static CSP removed.
- [x] `next` redirect parameter rejects cross-origin values.
- [x] JSON-LD output escapes `</script>` breakouts.

## Database / Supabase

- [x] **P0:** owner-approved migration `2026-11-29-restrict-product-price-column.sql` executed in SQL Editor.
- [x] Anon probe confirms `client_price` is no longer readable (`401`).
- [x] Anon probe confirms public catalogue columns remain readable (`200` with rows).
- [ ] Protected `/api/products/price` still works with a real session (requires credentials; unauthenticated path verified as `401`).
- [x] Public `/products` and three real product detail pages still render (`200`).
- [x] RLS confirmed on all sensitive tables; anon sees 0 rows.
- [x] `public.enquiries` exists, is empty, and denies anon reads.
- [x] Storage policies restrict writes to owner/admin folders; existing URLs unchanged.

## Provider configuration

- [ ] Deployment target reconciled (Vercel vs existing `netlify.toml`).
- [ ] `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` set at provider.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` set at provider (server-only, never `NEXT_PUBLIC_*`).
- [ ] `ADMIN_EMAILS`, `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET` set at provider.
- [ ] `ENQUIRY_WEBHOOK_URL` set only if HTTPS notifications are wanted (optional).
- [ ] `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` set if durable rate limiting is wanted (optional).
- [ ] `RATE_LIMIT_TRUST_PROXY` set only if behind a trusted proxy that overwrites `x-forwarded-for`.
- [x] HTTPS enforced; HSTS present on deployed responses.
- [ ] Provider logs and alerts enabled; Supabase backups and restore verified.
- [x] Vercel production deployment for `efed154` reported success and live smoke test passed.

## Post-deploy smoke test

- [x] `/`, `/about`, `/products`, `/blog`, `/solutions/support`, `/quote`, `/contact` → 200.
- [x] `/login` → 200; `/admin` and `/client/dashboard` unauthenticated → 307.
- [x] `/sitemap.xml`, `/robots.txt`, `/opengraph-image` → 200; canonical URL is `https://www.biozaz.com`.
- [x] `/skincare` → 404 (unchanged); product detail page → 200.
- [x] Response headers include nonce CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`; no permissive CORS.
- [x] `/api/auth/sdk-session` → 404.
- [x] Protected pricing endpoint and forged internal header → 401.
- [ ] Auth sign-in, client profile upload and admin product upload tested with real accounts (requires owner credentials).
- [ ] No new errors in provider logs during smoke test (provider logs not accessible from this environment).

## Rollback

- [ ] Rollback target identified: previous successful preview/branch commit.
- [ ] Note that the P0 migration is additive column-privilege DDL and can be reversed by restoring the prior grants if an unforeseen regression occurs.
- [ ] No destructive rollback (data deletion, history rewrite) authorized or performed.
