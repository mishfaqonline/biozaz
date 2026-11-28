# Changelog

All notable changes to Biozaz are documented here. No credentials or secret values are recorded.

## 2026-11-28 — P0 #4: Real enquiry workflows

- Added server-validated `POST /api/enquiries` with honeypot, rate limiting, Supabase storage and optional HTTPS webhook notification. No email delivery is claimed.
- Added protected admin read endpoint `GET /api/enquiries` using the existing admin role check.
- Added reusable `EnquiryFormClient` and wired general contact, `/quote` and `/demo` forms. Success feedback appears only after confirmed storage.
- Updated product quote CTAs, footer links and sitemap for the new lead routes.
- Added `src/lib/enquiries.js`, `docs/ENQUIRIES.md` and additive-only proposal `docs/migrations/2026-11-28-add-enquiries.sql`. **The migration has not been executed.**
- Added optional `ENQUIRY_WEBHOOK_URL` name to `.env.example`; no credentials or values were added.
- Verified: build passes; lint unchanged at 114 pre-existing errors/16 warnings with no diagnostics in new files; `/contact`, `/quote`, `/demo` return 200; invalid submissions return 400; honeypot returns 400; rate limit returns 429 on the sixth request; unauthenticated GET returns 401; valid submission returns honest 503 `storage_not_configured` because the proposed table does not exist yet.
- No database changes were made.

## 2026-11-28 — P0 #3: Remove false contact success message

- Removed the `?success=1` success notice from `src/components/ContactPage.jsx`.
- Verified: build passes; `/contact?success=1` no longer displays “Your request was sent successfully”.
- Real submission feedback is being added in P0 #4 and will only appear after confirmed storage.

## 2026-11-28 — P0 #2: Fix blog article routes

- Updated `src/app/blog/[slug]/page.jsx` to use Next.js 16 asynchronous `params` handling in both `generateMetadata` and the page component.
- Verified: build passes; all five `/blog/[slug]` URLs from `sitemap.xml` now return HTTP 200 with correct page titles (previously all 404).
- No database changes were made.

## 2026-11-28 — P0 #1: Protect client pricing

- Added `src/lib/productFields.js` with a public product-column allowlist and a sanitizer that strips private pricing fields.
- Updated public product pages, sitemap and `/api/products` to use the allowlist; anonymous API responses no longer include `client_price`/`clientPrice`.
- Added authenticated `GET /api/products/price` with server-side session and client-account authorization.
- Reworked `ClientPrice` to fetch pricing only after server authorization; public HTML no longer contains prices.
- Updated admin product loading to send the session token so admin pricing management remains intact.
- Verified: build passes (39 routes); `/api/products` has no pricing fields; public product pages contain no price data; protected price endpoint returns 401 without a valid session.
- No database changes were made.

## 2026-11-28 — Stage 3: Backup and branch

- Verified clean Git state on `main` at `861600c`.
- Created development branch `biozaz-transformation`.
- Verified `.env.local` and all credential files are excluded from Git.
- Hardened `.gitignore` to exclude `.env`, `.env.*`, `*.pem`, `*.key` and `*.pfx`, while keeping `.env.example` tracked.
- Added `docs/PROJECT_AUDIT.md` and `docs/IMPLEMENTATION_PLAN.md` from the read-only Stage 1 audit.
- No application source code, database data or deployment configuration was changed.
