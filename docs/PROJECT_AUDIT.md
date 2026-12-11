# Biozaz Project Audit

**Audit date:** 2026-11-28  
**Audit type:** Read-only Stage 1 audit (no source files modified)  
**Repository state during audit:** clean `main` at `861600c15c11bedfe58558153b75151f25263717`

> **Update — 2026-12-06:** Sections 4–5 below are historical findings from the original audit. Several P0/P1 items have since been resolved. Current local status: `npm run lint` reports **0 errors, 14 warnings**; `npm run build` succeeds; the security smoke test passes 15/15 against a local production server. Blog routes, enquiry storage, server-side portal protection and public pricing protection are implemented. Product pages now emit truthful `ItemPage` JSON-LD instead of ineligible `Product` rich results. See `docs/SEO.md` and `docs/FINAL_VERIFICATION.md` for current detail.

## 1. Technology stack

| Area | Finding |
| --- | --- |
| Framework | Next.js 16.4.6 App Router (Turbopack) |
| UI runtime | React 18.3.1 / React DOM 18.3.1 (Next.js 16 warns that React 18 is deprecated) |
| Language | JavaScript/JSX; no TypeScript configuration present |
| Styling | Tailwind CSS 3.4 with global component classes |
| Fonts | `Inter` via `next/font/google` |
| Database | Supabase (`@supabase/supabase-js` 2.95.3) |
| Other dependencies | `lucide-react`, `jspdf`, `react-hook-form` (unused in audited source) |
| Missing dependency | `src/utils/mailer.js` imports `nodemailer`, which is not installed. The file is currently unreferenced |
| Runtime | Node 22.21.0 locally; Next.js requires Node >= 20.9.0 |
| Deployment | Production responds from Vercel (`server: Vercel`); no deployment was performed during this audit |

## 2. Architecture

- Public App Router pages (as of the audit date): `/`, `/about`, `/products`, `/products/[slug]`, `/ultrasound`, `/healthcare-it`, `/skincare`, `/diagnostic-equipment`, `/blog`, `/blog/[slug]`, `/contact`, `/login`. The skincare route and category were removed on 2026-11-29.
- Category content is driven by `src/content/categories.js`; blog articles by `src/content/blog.js`.
- Products are read from Supabase with a static fallback in `src/assets/products.js` (6 static products; 5 database products observed).
- Admin and client portals live under `/admin` and `/client/*`.
- API routes use the Supabase service-role key **server-side only** via `src/lib/supabase/server.js`. Browser code uses the anon key only.
- Database schema and policies are documented in `docs/supabase_setup.sql`: `clients`, `admin_audit_logs`, `warranties`, `support_tickets`, `feedback`, `notifications`, `notification_settings`.
- Storage buckets referenced: `product-images`, `client-photos`.

## 3. What is working

- Production build succeeds (verified in an isolated temporary copy).
- Most public routes return HTTP 200.
- Supabase anon read access to `products` works; RLS prevents anonymous access to `clients`.
- Server-side admin authorization (`getAdminUserByRole`) and admin audit logging exist on admin APIs.
- Security headers are configured in `next.config.js`: HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, COOP.
- Metadata, canonical URLs, Open Graph, breadcrumbs, FAQ/Product/Article JSON-LD, sitemap and robots are partially implemented.
- Product detail, PDF datasheet generation, support ticket tracking, warranty records and DB-driven feedback display exist.

## 4. Audit findings by priority

### P0 — Critical

1. **Blog article routes are broken.** All `/blog/[slug]` pages return 404 although they are generated at build time and listed in `/blog` and `sitemap.xml`. Cause: synchronous `params.slug` usage in `src/app/blog/[slug]/page.jsx` under Next.js 16.
2. **Lead generation is not functional.** `ContactFormClient` only opens WhatsApp. No contact, quotation or demo enquiry endpoint or storage exists. `ContactNotice` shows a success message for `/contact?success=1` even though nothing was submitted or stored.
3. **Client pricing is publicly exposed.** `GET /api/products` returns `client_price`/`clientPrice` to anonymous callers; `ClientPrice` also receives the value through server-rendered props. Client-side hiding is not authorization.
4. **Admin/client page protection is client-side only.** `AdminPage` and `useRequireAuth` redirect after hydration. API routes are authorized server-side, but page routes lack server/middleware checks.

### P1 — High

5. `npm run lint` reports **114 errors and 16 warnings**, mostly conditional React hooks in `AdminPage`, `ClientLoginForm` and `src/features/client/*`, plus `setState`-in-effect and `react/display-name` violations.
6. Rate limits are in-memory `Map` instances, per-process only, and trust `x-forwarded-for`. No spam protection exists on public forms.
7. `CRON_SECRET` is absent locally. If missing in deployment, `/api/notifications/warranty-reminders` is unauthenticated. `.env.example` does not document `ADMIN_EMAILS`; `NEXT_PUBLIC_ADMIN_EMAILS` is unused.
8. Unsupported content claims: hard-coded `4.8/5` rating in `HomeSupportAndRatings`, plus “trusted by clinics/hospitals”, “24/7 services”, “highly qualified”, “worldwide”, and specific product warranty/AI/specification claims requiring verification.
9. SEO issues: canonical/sitemap/robots hardcode `https://biozaz.com` while the live domain is `www.biozaz.com`; `NEXT_PUBLIC_SITE_URL` is unset locally; product JSON-LD attributes Canon/Toshiba products to brand “Biozaz”; no privacy, terms, services, projects, quote, demo, PACS, DICOM or HIS pages; no GA4/Search Console integration.
10. Storage policy `product_images_*` allows any authenticated user to insert/update/delete any object in the bucket; uploads have no MIME/size validation.

### P2 — Improvements

11. `HomePage` is entirely a client component and embeds the contact form and map, increasing client JavaScript.
12. `jspdf` is imported into the product page client bundle; QR images depend on third-party `api.qrserver.com`.
13. Dead/unreferenced code: `ProductModal.jsx`, `ProductModal.css`, `MapEmbed.jsx`, `utils/mailer.js`, likely unused `react-hook-form`.
14. Two ESLint configs exist (`.eslintrc.json`, `eslint.config.mjs`); `dist/` contains stale build output.
15. Dual product sources (database and static fallback) can produce duplicate slugs and inconsistent specifications.

## 5. Tests performed in Stage 1

| Test | Result |
| --- | --- |
| `git status --porcelain` | Clean |
| `npm run lint` | FAIL — 114 errors, 16 warnings (pre-existing) |
| `npm run build` (isolated copy) | PASS — 38 routes |
| Route smoke test | All key routes 200 except all five `/blog/[slug]` routes (404) |
| Supabase anon REST read | `products` readable; `clients` blocked by RLS |
| Security header verification | All configured headers present |
| Secret scan of tracked files | Only `.env.example` tracked; no `.env.local` in history |

## 6. Safety constraints for implementation

- Do not execute database migrations without explicit approval.
- Do not delete existing features, products, customer records, admin functionality or Supabase data.
- Do not publish unverified company achievements, certifications, partnerships, testimonials, specifications or clinical claims.
- Do not claim email delivery without verified working credentials.
- Do not deploy to production or change DNS/domain settings.
- Never display, commit or expose secret values.
