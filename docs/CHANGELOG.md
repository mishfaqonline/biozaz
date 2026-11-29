# Changelog

All notable changes to Biozaz are documented here. No credentials or secret values are recorded.

## 2026-11-29 — Security follow-ups completed

- Replaced the JavaScript-set session mirror with `@supabase/ssr` httpOnly cookie sessions. Middleware verifies and refreshes cookies, clears invalid sessions, and passes an internal access-token header to existing server-side API checks.
- Added server-authoritative `POST /api/uploads` with authenticated authorization, magic-byte/image validation, size limits and scoped object paths. Browser upload helpers call this route, so no Supabase token is delivered to client JavaScript.
- Consolidated all API rate limits into `src/lib/rateLimit.js` with optional durable Upstash Redis counters, fail-closed behavior, and explicit `x-forwarded-for` trust handling.
- Replaced the static permissive CSP with a per-request nonce policy in middleware. Next.js scripts, GA4 and JSON-LD use the nonce; inline style attributes remain narrowly allowed.
- Verification: lint 0 errors/14 pre-existing warnings; production build passes; public routes return 200; protected pages redirect to login; unauthenticated pricing and upload endpoints return 401; all rendered scripts carry the CSP nonce. No production deployment or database change was made in this pass.

## 2026-11-29 — Enquiries migration executed and verified

- `public.enquiries` is now present in the site's Supabase project. The additive migration in `docs/migrations/2026-11-28-add-enquiries.sql` was executed in the SQL Editor after earlier attempts were not applied.
- Read-only verification: service role returns 200 with 0 rows; anonymous key returns 401. Existing tables, records, users, uploads and policies were untouched. No Supabase access token was used.
- End-to-end API verification: valid POST returns 201 with `delivery: "stored"` and a formatted `BZ-…` reference; the stored row had the expected trimmed message, `status: "new"` and `source: "website"`. Invalid and honeypot submissions return 400, rate limiting returns 429 on the sixth request, unauthenticated admin GET returns 401, and the unconfigured cron returns 503.
- The six verification rows were deleted via the service role; final table count is 0.
- Updated `docs/ENQUIRIES.md`, `docs/FINAL_VERIFICATION.md` and the migration header to reflect the completed state. No production deployment has been performed.

## 2026-11-29 — Migration/deployment approval recorded

- Owner approved executing the additive `public.enquiries` migration and deploying afterwards.
- Execution is blocked locally because there is no Supabase CLI/access token, Postgres connection string or DDL RPC; only `is_admin` is exposed through PostgREST. The approved SQL file is unchanged except for its status header.
- Deployment remains on hold until the table is created and verified read-only. A post-reporting read-only check still returned 404 for `public.enquiries`, so the table is not visible to this site's project. No credentials or secret values were displayed.

## 2026-11-29 — P2 final performance, SEO and verification

- Converted the homepage to a server component and cleaned/prioritized the hero slider image; enabled `lucide-react` import optimization.
- Added generated 1200×630 Open Graph and Twitter images at `/opengraph-image` and `/twitter-image`, replacing the logo as the default social preview.
- Added optional GA4 and Search Console hooks driven by public environment variables; no analytics tag renders when they are blank. Added the variable names to `.env.example` and allowlisted the GA4 script domain in CSP.
- Normalized canonical URL handling for trailing slashes and updated SEO/security/enquiry documentation. Recorded full results in `docs/FINAL_VERIFICATION.md`.
- Verified: lint 0 errors/14 warnings; build passes; all public routes and five blog articles return 200; `/skincare` returns 404; protected routes redirect; API authorization and honest enquiry failure states remain intact; no client pricing leaks; canonical/sitemap/robots/OG checks pass; no secret files are tracked.
- One probe initially used the wrong slug `/solutions/support-planning`; the real route `/solutions/support` returns 200 and is in the sitemap.
- No database changes were made in this pass and nothing was deployed. `public.enquiries` remains missing and its migration still requires approval.

## 2026-11-29 — Design system and homepage/company content

- Added Tailwind tokens (`canvas`, `surface`, `ink`, `muted`, `line`, `brand`, `rounded-card`) and shared `.eyebrow`, `.lead`, `.link-inline` classes with a global focus-visible outline.
- Rebuilt the homepage around Ultrasound and Healthcare IT: new factual hero copy, "What We Supply" cards, the existing product grid, a "How We Work" section, a concise About block and quote/contact calls to action. Removed the embedded contact form from the homepage in favour of dedicated lead routes.
- Rewrote the About page with factual scope, focus areas, history and working links; removed vague or promotional phrasing.
- Navigation now exposes `aria-label`, `aria-current` and `aria-expanded`; desktop links and the mobile menu switch at the `lg` breakpoint so eight primary links plus session controls do not crowd tablet widths. Secondary account links show from `xl`.
- Verified: `npm run lint` unchanged at 0 errors/14 warnings; `npm run build` passes; smoke checks confirm `/`, `/about`, `/solutions` and `/products` return 200 and the old promotional copy is gone.
- No database changes were made and nothing was deployed.

## 2026-11-29 — Skincare removal and P2 solution/catalogue work

- Removed the Skincare category, its `/skincare` route, both static skincare products, their images, CSV seed rows, navigation/footer links, metadata keywords, PDF wording and all marketing references. `/skincare` and both old product slugs now return 404; the sitemap has no skincare URLs. The live Supabase catalogue was checked read-only and contains 3 Ultrasound and 2 Healthcare IT rows, so no database change was required.
- Added URL-shareable catalogue filtering: `/products?category=…&search=…` is parsed server-side, mirrored into the client grid, and reflected in ItemList structured data. Filters expose `aria-pressed`, the search field has a label, and a live result count is shown. Shared logic lives in `src/lib/productSearch.js`.
- Added `/solutions` plus five fact-based guides: PACS, DICOM viewer, HIS integration, imaging infrastructure and support planning. Content avoids certifications, uptime promises, clinical-outcome claims and unverified partnerships. Pages include metadata, breadcrumb/FAQ JSON-LD and internal links, and are included in the sitemap.
- Added a Solutions entry to the main navigation and footer, and a solution-guide link on the Healthcare IT category page.
- Verified: `npm run lint` remains at 0 errors/14 pre-existing warnings; `npm run build` passes; smoke checks confirm all new routes return 200, removed skincare routes return 404, and the sitemap/homepage contain no skincare references.
- No database changes were made and nothing was deployed.
- Owner approval for the storage-policy migration was recorded on 2026-11-29. The migration was then executed in the Supabase SQL Editor; read-only checks confirmed `is_admin()` exists and product rows/buckets are unchanged. Exact policy rows remain verifiable only in the SQL editor.

## 2026-11-29 — P1: Upload validation and portal hook fixes

- Added `src/lib/uploads.js` with shared JPG/PNG/WebP and 5 MB validation and safe, MIME-derived object paths. Admin product uploads use `products/...`, admin client photos use `clients/admin/...`, and client profile photos use `clients/<user id>/...`. File inputs now advertise the supported types.
- Proposed `docs/migrations/2026-11-29-harden-storage-policies.sql`: admin-only product-image writes, owner-folder-scoped client-photo writes, an `is_admin()` helper and an extension allowlist at the storage layer. **The migration has not been executed.** Read policies are unchanged so existing image URLs keep working.
- Moved every React hook above conditional returns in `AdminPage`, all client portal pages, the admin support/warranty panels and `NotificationBell`. `ClientResetPage` and the admin auth effect now guard the null-Supabase case inside the effect instead of skipping hook registration. `MapEmbed` uses a named memoized component.
- Pagination resets on filter changes now happen in the panel change handlers where feasible; data-loading effects retain their existing timing with narrowly scoped `set-state-in-effect` suppressions.
- Verified: `npm run lint` now reports **0 errors, 14 warnings** (previously 106 errors, 15 warnings); the remaining warnings are pre-existing `exhaustive-deps` and `<img>` notices. `npm run build` passes with 44 routes.
- No database changes were made and nothing was deployed.

## 2026-11-28 — P1: Canonical URLs and SEO corrections

- Canonical domain now defaults to `https://www.biozaz.com` and can be overridden by `NEXT_PUBLIC_SITE_URL`. Sitemap, robots, metadata and JSON-LD use the shared helper instead of hard-coded domains.
- Product structured data no longer labels manufacturer-named products as brand “Biozaz”; it identifies Biozaz as seller.
- Added `/privacy` and `/terms` pages, linked in the footer and sitemap.
- Added `docs/SEO.md` documenting canonical handling and remaining SEO work.
- Verified: build passes; lint unchanged at 106 errors/15 warnings with no diagnostics in SEO files; canonical is `https://www.biozaz.com`; sitemap contains 23 canonical URLs and no non-www domain; robots sitemap URL is canonical; legal and lead routes return 200; product JSON-LD has seller but no false Biozaz brand.
- No database changes were made.

## 2026-11-28 — P1: Unsupported claims corrected

- Replaced the hard-coded `4.8/5` rating and “trusted by clinics and hospitals” text in `HomeSupportAndRatings` with ratings calculated from public feedback; empty state is now factual.
- Rewrote unsupported wording on About, Home, Contact, footer, product section and admin login copy. Removed claims of 24/7 service, worldwide reach, “highly qualified”, “superior quality” and unverified trust.
- Added a note on product pages asking customers to confirm final configuration and warranty terms.
- Verified: build passes; lint unchanged at 106 errors/15 warnings; rendered `/`, `/about`, `/contact` and a product page contain none of the removed claim strings.
- No database changes were made.

## 2026-11-28 — P0 #6: Warranty reminder cron hardening

- `POST /api/notifications/warranty-reminders` now requires `CRON_SECRET` and fails closed with HTTP 503 when it is missing. Secret comparison is constant-time and requests are rate limited.
- Documented the requirement in `.env.example` and added `docs/SECURITY.md`.
- Verified: build passes; lint unchanged at 106 errors/15 warnings with no diagnostics in changed files; unconfigured cron POST returns 503 without database work.
- No database changes were made.

## 2026-11-28 — P0 #5: Server-side portal protection

- Added `src/middleware.js` to verify the Supabase access token on every `/admin/*` and `/client/*` request. Admin routes additionally verify the `clients.role === 'admin'` server-side using the service-role key.
- Added `src/components/SessionCookieSync.jsx` and `src/lib/sessionCookie.js` to mirror the existing Supabase JWT into a server-visible cookie. Existing email/password login is preserved; `/login?next=...` now returns users to the requested page.
- Kept `/client/reset` reachable for password recovery links.
- Verified: build passes with middleware; lint improved from 114 to 106 errors with no diagnostics in changed files; unauthenticated `/admin`, `/client` and `/client/dashboard` return 307 to `/login`; invalid cookie returns `error=session_expired`; `/client/reset`, `/login`, `/` and `/products` remain 200.
- Remaining risk: the mirrored cookie is JavaScript-set and therefore not `httpOnly`. It contains the same JWT already stored by Supabase client-side. A future upgrade to `@supabase/ssr` cookie sessions would remove this exposure.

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
