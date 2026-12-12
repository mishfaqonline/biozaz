# BIOZAZ SEO / AEO / GEO Audit (Local)

**Date:** 2026-12-12  
**Mode:** Local code inspection + build validation + read-only production checks.

## Verified (Local Code)
- **Metadata:** Root layout sets metadataBase, default title template, OG/Twitter defaults, organization/website JSON-LD. Pages use `buildMetadata()` with canonical path and index controls.
- **Canonical domain:** `src/lib/site.js` defaults to `https://www.biozaz.com` (overridable by env).
- **Robots:** `src/app/robots.js` allows public crawl, disallows `/admin`, `/client`, `/login`, `/api/`; sitemap declared.
- **Sitemap:** `src/app/sitemap.js` includes canonical public static routes, category/solution/blog routes, and product detail URLs from DB/fallback; uses canonical base URL.
- **Private/indexation:** admin/client/login layouts set `index:false`.
- **Canonical/duplicates:** Canon Aplio Go canonical is `/products/canon-aplio-go`; legacy `/products/canon-aplio-go-ultrasound` has permanent redirect in middleware and page-level canonical guard.
- **Structured data:** Organization/WebSite/BreadcrumbList/FAQ/ItemPage/CollectionPage used. No fabricated offers, reviews, aggregateRating, prices, certifications.
- **AEO/GEO content quality:** Product pages include overview, specs table, FAQs, confirmation checklist, related products, and quotation CTA; copy avoids medical outcome claims.

## Read-Only Production Observations
- `https://www.biozaz.com/sitemap.xml`: PASS (canonical https URLs).
- `https://www.biozaz.com/robots.txt`: PASS, references canonical sitemap.
- `https://www.biozaz.com/products/canon-aplio-go-ultrasound`: 301 -> `/products/canon-aplio-go` (observed).
- `https://biozaz.com/`: 307 -> `https://www.biozaz.com/` (temporary redirect; should be permanent 301/308 at domain level).
- Prod smoke: `production_headers` failed because CSP nonce not present on live response (prod behind local code).

## Gaps / Owner Input
- Manufacturer-approved Canon Aplio Go wording and trademark styling.
- Founding year/team/leadership, publishable client names/counts, certifications/accreditations (do not invent).
- Search Console/Bing verification post-deploy checks need owner access.

## No Ranking/Citation Promises
Changes improve crawlability/clarity; no ranking or AI-citation guarantees.