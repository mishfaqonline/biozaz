# Biozaz Implementation Plan

Approved by the project owner on 2026-11-28. Work is performed on branch `biozaz-transformation`; `main` at `861600c` remains unchanged.

## Stage 3 — Backup and branch

- [x] Verify clean Git state and `main`/`origin/main` at `861600c`.
- [x] Create development branch `biozaz-transformation`.
- [x] Confirm `.env.local` and secret files are untracked.
- [x] Harden `.gitignore` against `.env`, `.env.*`, keys and certificates.
- [x] Record the audit and plan in documentation.

## P0 — Critical fixes (in approved order)

1. **Protect client pricing.** [x] Remove `client_price`/`clientPrice` from public product reads and server-rendered props. Expose it only through an authenticated API with server-side authorization. Preserve admin pricing management.
2. **Fix blog routes.** [x] Convert `src/app/blog/[slug]/page.jsx` to Next.js 16 asynchronous params handling in both `generateMetadata` and the page component.
3. **Remove false contact success message.** [x] Delete the query-parameter-based success notice.
4. **Implement genuine enquiries.** [x] Add server-side validated contact, quotation and demo request workflows with verified storage and honest delivery status. No fake success messages. Email delivery is used only when credentials are confirmed; otherwise storage is the confirmed outcome and the limitation is documented. Additive migration approved, executed in the SQL Editor on 2026-11-29 and verified read-only and end-to-end.
5. **Protect admin/client pages server-side.** [x] Add middleware/session verification while preserving the existing Supabase auth flow and all existing API authorization.
6. **Review the warranty reminder cron endpoint.** [x] Require `CRON_SECRET` when the endpoint is enabled; fail closed in production; document configuration without values.

## P1 — High priority

- [x] Fix `ADMIN_EMAILS`/`CRON_SECRET` documentation and `.env.example` names.
- [x] Correct or remove unsupported ratings and business claims.
- [x] Correct canonical URLs, sitemap/robots domain handling, structured data and add missing legal pages. Dedicated solution pages remain in P2.
- [x] Tighten storage permissions and validate uploads. Client-side JPG/PNG/WebP and 5 MB checks are shared in `src/lib/uploads.js`; upload paths are scoped to `products/`, `clients/<uid>/` and `clients/admin/`. A permission-only policy correction is in `docs/migrations/2026-11-29-harden-storage-policies.sql`. Owner approval was given and the migration was executed in the Supabase SQL Editor on 2026-11-29. Read-only checks confirmed the `is_admin()` helper, unchanged product rows (5) and unchanged storage buckets. Exact policy rows are only readable in the SQL editor.
- [x] Fix React hook errors and lint issues in portal components. All hooks now run unconditionally; lint is down from 106 errors to 0 errors (14 pre-existing warnings remain). Narrow inline suppressions cover the `set-state-in-effect` rule on data-loading effects.

## P2 — Improvements

- [x] Design system: Tailwind colour/radius tokens in `tailwind.config.js`, shared `.eyebrow`, `.lead` and `.link-inline` classes plus global focus-visible styling, increased use of `Card`/`Button`/`SectionHeader`, labelled navigation with `aria-current`, `aria-expanded` and a `lg` breakpoint for desktop links/mobile menu.
- [x] Homepage and company content transformation: factual rewrite centred on Ultrasound and Healthcare IT, a clearer "What We Supply / How We Work" structure, shared components instead of the embedded contact form, and updated About page copy and links.
- [x] Product catalogue filtering/search: shared `src/lib/productSearch.js`, URL-synced category/search state on `/products`, accessible filters and result count, and matching structured data. Product detail page layout was not redesigned.
- [x] Healthcare IT solution pages: `/solutions` index and fact-based guides for PACS, DICOM viewers, HIS integration, imaging infrastructure and support planning, linked from navigation, footer, the healthcare IT page and the sitemap.
- [x] Performance and SEO optimization, documentation and final testing. Homepage is server-rendered, the hero image is prioritized, `lucide-react` import optimization is enabled, and generated Open Graph/Twitter images plus optional GA4/Search Console hooks were added. Results are recorded in `docs/FINAL_VERIFICATION.md`.

## Security follow-ups — 2026-11-29

- [x] Replaced the JavaScript-set session mirror with `@supabase/ssr` httpOnly cookie sessions. Middleware verifies cookies, refreshes them, clears invalid cookies, and injects an internal request header for existing server-side API authorization.
- [x] Consolidated all API rate limits in `src/lib/rateLimit.js` with optional durable Upstash Redis counters, fail-closed behavior, and explicit trusted-proxy handling.
- [x] Replaced the static permissive CSP with a per-request nonce policy in middleware, including nonce propagation to Next.js scripts, GA4 and JSON-LD.
- [x] Re-ran lint, build and local route verification. No production deployment or database change was made.

### Content decision — 2026-11-29

- The Skincare category and its two static products were removed from the site, source data, CSV seeds, assets, navigation, metadata and sitemap. The live Supabase catalogue was checked and contains no skincare rows, so no database change was needed. The historical Stage 1 audit retains its original dated observation with a removal note.

## Database policy

Only additive, non-destructive SQL migrations will be proposed. No migration will be executed without explicit owner approval. Existing tables, records, users, files and admin access are preserved.

## Deployment policy

No production deployment without explicit approval. Preview deployment only after functional, security and build checks pass.
