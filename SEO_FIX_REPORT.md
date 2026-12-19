# BIOZAZ SEO / AIO / GEO Fix Report

Date: 2026-06-16
Site: https://www.biozaz.com
Stack (discovered): **Next.js 16.1.6 App Router** (React 18, Tailwind, Supabase, Vercel-friendly). Not a Vite SPA.

## Findings (Step 0)

- **Framework/routing:** Next.js App Router in `src/app` with server-rendered pages (no empty SPA shell). Metadata routes already existed: `src/app/robots.js`, `src/app/sitemap.js`, dynamic OG images.
- **Brand/site:** Biozaz (BIOZAZ Pvt Ltd), Pakistan-based medical equipment & healthcare IT supplier (ultrasound, PACS/DICOM, diagnostic equipment). Canonical host configured as `https://www.biozaz.com` in `src/lib/site.js`.
- **Public routes:** `/`, `/about`, `/products`, `/products/[slug]`, `/ultrasound`, `/healthcare-it`, `/diagnostic-equipment`, `/solutions`, `/solutions/[slug]`, `/blog`, `/blog/[slug]`, `/resources/glossary`, `/contact`, `/quote`, `/demo`, `/privacy`, `/terms`.
- **Private/auth routes (noindex):** `/login`, `/client`, `/client/reset`, `/client/dashboard`, `/client/feedback`, `/client/profile`, `/client/support`, `/client/warranty`, `/admin`, `/api/*`.
- **Hosting/config:** No `vercel.json` / `netlify.toml` before fix. `next.config.js` had headers and one legacy product redirect. Middleware handled auth/CSP.
- **Existing SEO assets:** `robots.js`, `sitemap.js`, `llms.txt`, `site.webmanifest`, `BingSiteAuth.xml`, Google verification file, JSON-LD (Organization/WebSite/Breadcrumb/FAQ/Article/ItemPage), canonical/OG helpers.
- **Issues found:** empty conflicting `src/app/robots.txt/` and `src/app/sitemap.xml/` directories; no host/protocol/trailing-slash redirect enforcement; `/client` login page indexable duplicate surface (layout already noindex but host/canonical duplicates still possible); `html lang="en"` (not `en-PK`); missing hreflang/OG locale; robots missing some explicit AI crawlers (`Claude-SearchBot`, `Applebot-Extended`) and param rules; no `llms-full.txt`; no `netlify.toml`/`vercel.json` fallback; not-found page had odd canonical; footer missing Glossary link.
- **Prompt mismatch (safe choice):** The prompt assumed a Vite doctor-booking SPA with doctor/specialty/city routes. I did **not** invent doctor/specialty/city/booking content. I applied the same SEO/AIO/GEO fixes to the real Biozaz medical-equipment site.

## GSC Issue -> Fix Mapping

| GSC issue (16 Dec 2026) | Pages | Root cause (likely) | Fix applied |
|---|---:|---|---|
| Discovered – currently not indexed | 10 | Weak crawl signals / host variants / sitemap not submitted; possible confusion from empty `app/robots.txt` & `app/sitemap.xml` dirs | Removed empty conflicting dirs; ensured sitemap/robots routes generate correctly; added canonical host redirects (www/https/trailing slash/lowercase) in middleware + Next redirects + vercel config; strengthened internal links (footer glossary/blog links) and self-referencing canonicals/hreflang; real server-rendered HTML already present. Owner must submit sitemap + request indexing in GSC. |
| Alternative page with proper canonical tag | 3 | http/https, non-www/www, trailing-slash or case variants | Enforced canonical host `https://www.biozaz.com` with 301 redirects in `src/middleware.js`, `next.config.js`, and `vercel.json`; added Netlify fallback; canonical tags self-reference canonical URL; added `trailingSlash: false`. |
| Not found (404) | 2 | Dead/legacy URLs | Kept existing 301 for `/products/canon-aplio-go-ultrasound` -> `/products/canon-aplio-go`; verified internal links point to real routes; proper noindex 404 page (`src/app/not-found.jsx`) with helpful links. Owner should map the exact 2 GSC URLs to redirects if they are external/legacy slugs not in repo. |
| Blocked by robots.txt | 1 | Private route blocked (expected) or robots route conflict | Confirmed robots blocks only private paths (`/admin`, `/client`, `/login`, `/api/`); removed empty `src/app/robots.txt` dir conflict; added explicit AI crawler allow rules; login/client/admin pages are `noindex`. If the blocked URL is a public page, remove it from disallow (none found). |
| Crawled – currently not indexed | 1 | Thin/duplicate or low-value page | Ensured login/client pages are `noindex`; strengthened home answer-first copy/metadata; kept public pages with unique titles/descriptions/canonicals/JSON-LD. Owner should inspect the exact URL in GSC and add content if needed. |
| Sitemap not submitted | all | No sitemap submitted in GSC | Sitemap exists at `/sitemap.xml` (Next metadata route) and is referenced by robots. Owner must submit in GSC/Bing. |

## Changes Made (file by file)

- `src/middleware.js` - added canonical host/protocol/trailing-slash/lowercase 301 redirect for `biozaz.com`/`www.biozaz.com`; kept legacy product redirect and existing auth/CSP logic.
- `next.config.js` - added `trailingSlash: false`; added host redirect (`biozaz.com` -> `https://www.biozaz.com`).
- `src/lib/site.js` - added hreflang alternates (`en-PK`, `x-default`), `og:locale=en_PK`, OG image width/height, kept canonical/self-referencing metadata defaults.
- `src/app/layout.jsx` - changed `<html lang="en">` to `<html lang="en-PK">`.
- `src/app/robots.js` - expanded explicit AI/search crawler rules (`Claude-SearchBot`, `Applebot-Extended`); added param disallows (`utm_`, `session_`); added `host`.
- `src/app/robots.txt/` (empty dir) - removed (conflicted with robots metadata route).
- `src/app/sitemap.xml/` (empty dir) - removed (conflicted with sitemap metadata route).
- `src/app/not-found.jsx` - removed odd `/404` canonical; set 404 robots to `noindex,nofollow`.
- `src/components/HomePage.jsx` - made H1/intro more explicit and answer-first for SEO/AIO ("Medical Equipment & Healthcare IT Solutions in Pakistan" / clear Biozaz definition).
- `src/components/Footer.jsx` - added Glossary link; labeled Blog clearly for stronger internal linking.
- `public/llms.txt` - refreshed with last-updated date, Instagram, full solution links, llms-full reference.
- `public/llms-full.txt` - added expanded AI-citable company/service/process/contact/facts context.
- `vercel.json` - added host redirect + static asset cache headers fallback.
- `netlify.toml` - added Netlify redirect/header fallback (owner can ignore if not on Netlify).
- `scripts/validate-schema.mjs` - added JSON-LD validation script for rendered pages.
- `package.json` - added `seo:check` alias.
- `SEO_FIX_REPORT.md` - this report.

## Verification

- `npm run build` passed (Next.js 16.4.6, Turbopack).
- Build output shows static metadata routes: `○ /robots.txt`, `○ /sitemap.xml`, `○ /opengraph-image`.
- Local production smoke (`next start` + `node scripts/seo-check.mjs --base-url=http://localhost:3210`) passed with **0 failures, 0 warnings**.
- Confirmed rendered pages include title, meta description, canonical, single H1, JSON-LD, and expected 404 noindex behavior.
- Confirmed robots contains sitemap and allows public crawling while blocking private routes.

## TODO for owner (manual / needs real data)

1. **Submit sitemap in Google Search Console** for `https://www.biozaz.com/sitemap.xml` and use URL Inspection -> Request indexing for home, top category/solution pages, and the 10 "Discovered - currently not indexed" URLs.
2. **Click "Validate fix"** for each GSC issue after deploy (alternate canonical, 404, robots block, crawled-not-indexed, discovered-not-indexed).
3. **Confirm canonical domain in hosting**: set Vercel primary domain to `www.biozaz.com` and ensure `biozaz.com` redirects to it (code also redirects, but platform-level is best).
4. **Provide the exact 2 GSC 404 URLs and the 1 blocked URL** if they are not covered by existing redirects/rules; add 301 redirects for legacy slugs.
5. **Submit sitemap in Bing Webmaster Tools** too (helps Bing/Copilot/ChatGPT discovery).
6. **Business profiles / sameAs:** add real, verified social/profile URLs (LinkedIn/Facebook/X/YouTube/Google Business Profile) to `src/lib/site.js` `sameAs` only when they exist.
7. **Regulatory/trust claims:** do not publish PMDC/DRAP/ISO/CE/FDA/regulatory approvals unless verified. Add real certifications only with evidence.
8. **Reviews/ratings:** do not add AggregateRating/review schema until real, visible, verifiable reviews exist.
9. **Content growth for indexing:** publish more original medical-equipment/healthcare-IT guides (Pakistan context) with dates, author/reviewer where real, and internal links from home/category pages.
10. **OG image:** current site uses dynamic OG image routes (`/opengraph-image`). If you want a static brand image, add a designed `public/og-default.png` (1200x630) and reference it.
11. **Internationalization:** only add Urdu (`ur`) hreflang/pages when real Urdu content exists.
12. **Monitor GSC after 7-14 days** and re-check Coverage/Enhancements; prioritize pages with impressions but low CTR by refining titles/descriptions.

## Round 2 (2026-06-16) — Content growth + internal linking

### What was added
- **10 new blog guides** (Pakistan-focused, answer-first, key takeaways, tables/bullets, FAQs, quote/demo CTAs, related solutions/glossary):
  1. `/blog/how-to-choose-an-ultrasound-machine-for-clinic-hospital-pakistan`
  2. `/blog/ultrasound-machine-types-explained`
  3. `/blog/medical-equipment-warranty-amc-after-sales-service-pakistan`
  4. `/blog/hospital-information-system-basics-pakistan`
  5. `/blog/lis-ris-pacs-explained-for-labs-and-diagnostic-centers`
  6. `/blog/how-to-set-up-a-diagnostic-center-equipment-it-checklist`
  7. `/blog/new-vs-refurbished-medical-equipment-risks-and-how-to-decide`
  8. `/blog/medical-equipment-procurement-checklist-hospitals-clinics`
  9. `/blog/preventive-maintenance-schedule-for-diagnostic-equipment`
  10. `/blog/how-to-request-a-quote-and-demo-for-medical-equipment`
- **Glossary expanded** from 6 to 36 terms in `src/content/glossary.js` and rendered at `/resources/glossary` with `DefinedTermSet` JSON-LD, `Why it matters`, and related guide/solution/category links.
- **Editorial policy page** added: `/resources/editorial-policy` (writing/review/update policy, medical/regulatory disclaimer, company facts). Linked from footer, about, home.
- **About page improved** with company-facts block (matching llms.txt) and "How we review content" section.
- **Blog hub improved** (`/blog`) with category sections and resource links.
- **Blog post template improved** (`src/app/blog/[slug]/page.jsx`) to render key takeaways, last-updated, related solutions, related glossary terms, and quote/demo CTAs.
- **Solution template improved** (`src/components/SolutionPage.jsx`) with related guides, related glossary terms, extra FAQs (up to 6), and demo CTA.
- **Product template improved** (`src/app/products/[slug]/page.jsx`) with 5 FAQs, related guides, related glossary terms, and demo CTA.
- **Home page** got a "Popular guides" section linking to key guides/glossary/editorial policy.
- **Sitemap/llms updated**: editorial policy and new guide URLs added to sitemap/llms-full.
- **Audit artifact**: `SEO_CONTENT_AUDIT.md`.

### Before/after inbound-link estimate

| URL / group | Before (est.) | After (est.) | Notes |
|---|---:|---:|---|
| /blog (hub) | 2-3 | 6+ | Nav/footer/home/resources links |
| New blog posts | 0 | 4+ each | Blog hub + related posts + home popular guides + product/solution related guides |
| /resources/glossary | 2-3 | 6+ | Footer/home/blog/about/resources links |
| /resources/editorial-policy | 0 | 4+ | Footer/home/about/llms |
| /solutions/* | 3-4 | 6+ | Solutions hub + related solutions + blog related solutions + glossary |
| /products/* | 3-4 | 5+ | Products/catalog + related products + blog/product sections + CTAs |
| /quote and /demo | 3-4 | 8+ | Nav/home/product/solution/blog CTAs |

### Quality gate results
- `npm run build`: PASS (Next.js 16.4.6, Turbopack).
- `node scripts/seo-check.mjs --base-url=http://localhost:3211`: PASS (0 failures, 0 warnings).
- No "TODO/lorem/coming soon" strings found in `src/content`, `src/components`, `src/app`.

### Round 2 TODO for owner
- Replace any general guidance with verified Pakistan-specific figures/certifications when available (service times, regulatory registrations, warranty durations, prices).
- Confirm and publish only verified regulatory claims (DRAP/ISO/CE/FDA) with evidence.
- Add real team/author/reviewer identities if desired (currently uses "Biozaz Editorial Team").
- Add real product specs/photos/manuals for product pages with thin catalog data.
- Submit new guide URLs in GSC URL Inspection (start with top 5) and in Bing Webmaster Tools.
- Share guides on LinkedIn/Facebook/WhatsApp Business channels for initial discovery/backlinks.
- Review GSC Coverage/Performance at 14 and 30 days.

## Round 3 (2026-12-19) — GSC "not indexed" fixes

> Note: Production was still serving the old deployment at audit time (preview URL was Vercel-protected; live `www.biozaz.com` returned old robots/sitemap and 404 for round-2 pages). Code fixes below are in repo; owner must deploy/merge.

| GSC issue | Fix | Files | Test |
|---|---|---|---|
| Discovered – currently not indexed (11) | Added crawlable HTML sitemap `/sitemap` linked from footer; strengthened internal links (footer sitemap link, related blocks already in templates); kept sitemap URLs canonical/noindex-free. | `src/app/sitemap/page.jsx`, `src/components/Footer.jsx`, `src/app/sitemap.js` | build pass, robots-test |
| Alternative page with proper canonical (3) | Enforced host/protocol/trailing-slash/lowercase redirect in middleware; permanent apex redirect in next.config; vercel.json fallback; canonical/hreflang self-referencing. | `src/middleware.js`, `next.config.js`, `vercel.json`, `src/lib/site.js` | redirect-test (static), code review |
| Not found (404) (2) | Added `scripts/legacy-urls.json` (known legacy `/products/canon-aplio-go-ultrasound`, `/home`, `/index`) wired into next.config redirects; 404 page remains noindex with helpful links. | `scripts/legacy-urls.json`, `next.config.js`, `src/app/not-found.jsx` | redirect-test |
| Blocked by robots.txt (1) | Confirmed disallow rules only private prefixes (`/admin`, `/client`, `/login`, `/api/`); added param rules (`utm_`, `session_`, `fbclid`, `gclid`); robots-test checks public paths not blocked. | `src/app/robots.js`, `scripts/robots-test.mjs` | robots-test PASS |
| Crawled – currently not indexed (1) | Improved key page titles/descriptions/H1s for buyer intent; added 4 more buyer-intent guides with FAQs/schema/internal links. | `src/app/page.jsx`, `src/app/products/page.jsx`, `src/app/solutions/page.jsx`, `src/app/quote/page.jsx`, `src/app/demo/page.jsx`, `src/content/categories.js`, `src/content/blog.js` | build pass |
| Sitemap not submitted | Sitemap exists and referenced in robots; added IndexNow key + script for Bing/Copilot. | `public/biozaz-indexnow-2026-key-7f3c9a2b4d1e.txt`, `scripts/indexnow.mjs` | manual after deploy |

### Additional Round 3 changes
- Security: `Cross-Origin-Resource-Policy: same-site`, CSP `report-uri /api/csp-report` + rate-limited report endpoint, `docs/CSP_ROLLOUT.md`, `docs/SUPABASE_RLS_CHECKLIST.md`.
- Scripts: `scripts/legacy-urls.json`, `scripts/robots-test.mjs`, `scripts/redirect-test.mjs`, `scripts/gsc-fix-check.mjs`, `scripts/indexnow.mjs`.
- 4 new guides: ultrasound price factors (Pakistan), portable vs trolley ultrasound, digital X-ray vs CR, cloud vs on-premise HIS.

### TODO for owner (Round 3)
- Deploy/merge this branch to production; verify `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/sitemap`, `/resources/editorial-policy` return new content on `www.biozaz.com`.
- In Vercel Domains make `www.biozaz.com` primary and enforce single-hop 301/308 apex->www.
- GSC: submit sitemap, request indexing for home/products/ultrasound/healthcare-it/top guides, validate fixes on all 5 issue rows.
- Bing Webmaster Tools: submit sitemap and run `node scripts/indexnow.mjs`.
- Add real verified prices/certifications/regulatory details only where evidence exists.
- Get 3–5 real backlinks (LinkedIn/Facebook/company profiles, partners, directories).
- Re-check GSC on 2 Jan and 16 Jan.
