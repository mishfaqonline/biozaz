# Changelog

All notable changes to Biozaz are documented here. No credentials or secret values are recorded.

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
