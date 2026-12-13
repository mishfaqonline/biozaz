# BIOZAZ Structured Data & GEO Audit

Date: 2026-12-13  
Branch: `audit/seo-security`  
Scope: Local audit and safe structured-data/GEO improvements only. No production, deployment, DNS, Vercel, Supabase, database, or dependency changes.

## Safety / Preservation

- Inspected Git branch and working tree before changes.
- Preserved existing modifications (not reverted/overwritten):
  - `package-lock.json` (pre-existing modified)
  - `src/app/page.jsx` (pre-existing modified)
  - `src/components/HomePage.jsx` (pre-existing modified)
  - `docs/audits/BIOZAZ_HOMEPAGE_SEO_OPTIMIZATION.md` (pre-existing untracked)
- No destructive Git commands used. No commit/push/merge/branch switch.

## What Was Inspected

- `src/lib/site.js` (metadata + JSON-LD helpers)
- `src/components/JsonLd.jsx` (JSON-LD rendering, safe `<` escaping)
- `src/app/layout.jsx` (global Organization/WebSite JSON-LD)
- `src/app/page.jsx` (homepage metadata + Breadcrumb/FAQ JSON-LD)
- `src/app/about/page.jsx` (AboutPage JSON-LD)
- `src/app/contact/page.jsx` (ContactPage JSON-LD)
- `src/app/products/page.jsx` (CollectionPage/ItemList JSON-LD)
- `src/app/products/[slug]/page.jsx` (ItemPage + Breadcrumb + FAQ JSON-LD; explicit note why Product rich-result markup is not emitted)
- `src/app/solutions/*`, `src/app/blog/*`, category/terms/privacy/quote/demo/resources pages (Breadcrumb/FAQ/Article schema usage)
- `src/app/robots.js`, `src/app/sitemap.js`
- `public/` (no existing `llms.txt`)

## Existing vs Added Schemas

| Schema / Signal | Status (before) | Status (after) | Notes |
|---|---|---|---|
| Organization | Present (global, layout) | Present (enhanced) | Added `@id`, factual `description`, and `contactPoint` (sales, email/phone/language). No invented facts. |
| WebSite | Present (global, layout) | Present (enhanced) | Added `@id` and `publisher` reference to Organization `@id`. SearchAction kept (matches `/products?search=`). |
| LocalBusiness | Not present | Not added | Not added. BIOZAZ has a published address/phone, but adding LocalBusiness (or a subtype) risks an inaccurate business-type claim; Organization already represents the company factually. No medical-clinic/lab subtype was used. |
| Product | Not present (intentional) | Not added | Product pages intentionally emit `ItemPage` (not Product) because products are quotation-only with no verified public price, reviews, or ratings. Adding Product offers/reviews/ratings would be invented/unsupported. |
| BreadcrumbList | Present (multiple pages) | Unchanged | Valid JSON-LD on homepage. |
| FAQPage | Present (homepage/solution/blog/category etc.) | Unchanged | Homepage FAQ JSON-LD valid and matches visible FAQ content. |
| ContactPage | Present (`/contact`) | Unchanged | Contains inline Organization mainEntity with same published contact/address facts. |
| AboutPage | Present (`/about`) | Unchanged | Factual description. |
| CollectionPage + ItemList | Present (`/products`) | Unchanged | URL-based list; no ineligible Product rich-result markup. |
| Article | Present (blog posts) | Unchanged | Not modified. |

## Duplicate / Invalid / Contradictory Structured Data

- No invalid JSON-LD blocks found on validated rendered pages (homepage, contact, about, products).
- No contradictory company facts found (name, legal name, phone, email, address, URL consistent).
- Minor duplication observed (not changed): `/contact` includes a ContactPage with an inline `Organization` mainEntity in addition to the global Organization from layout. This is consistent/factual, not contradictory.
- No LocalBusiness/medical-clinic/diagnostic-lab schema was added.

## JSON-LD Validation (Rendered Local HTML)

Validation method: `npm run build`, started local production server (`next start -p 3198`), fetched rendered pages with PowerShell `Invoke-WebRequest`, extracted `application/ld+json` blocks, and parsed with `ConvertFrom-Json`.

| Page | JSON-LD blocks | Parsed types | Result |
|---|---:|---|---|
| `/` (homepage) | 4 | Organization (`@id .../#organization`), WebSite (`@id .../#website`), BreadcrumbList, FAQPage | PASS (valid JSON, expected types) |
| `/contact` | 3 | Organization, WebSite, ContactPage | PASS |
| `/about` | 3 | Organization, WebSite, AboutPage | PASS |
| `/products` | 4 | Organization, WebSite, CollectionPage, BreadcrumbList | PASS |

Homepage Organization/WebSite fields confirmed (rendered): name/legalName/url/logo/description/email/telephone/address/contactPoint/sameAs; WebSite publisher references Organization `@id`. No invented addresses, hours, geo coordinates, ratings, reviews, prices, or social profiles were added.

## llms.txt

- Created: `public/llms.txt`
- Public URL (local/prod path): `/llms.txt` (full: `https://www.biozaz.com/llms.txt`)
- Local validation: `GET /llms.txt` returned `200`.
- Content basis: factual, based on published site/company info already present in code/site (company name, Karachi/Pakistan HQ statement, published contact details, published solution/product categories, important public pages).
- Explicitly states BIOZAZ is not described on the website as a medical laboratory or diagnostic clinic.

### llms.txt contents

```text
# BIOZAZ (Biozaz)

> Biozaz is a Pakistan-based medical equipment and healthcare technology company. BIOZAZ (Pvt) Ltd is headquartered in Karachi, Pakistan, and supplies medical equipment and healthcare IT solutions for hospitals, clinics, and diagnostic centers.

## What BIOZAZ does
- Supplies medical equipment and healthcare technology solutions.
- Product and solution areas published on the website include ultrasound systems, healthcare IT, PACS and DICOM viewing workflows, and diagnostic imaging equipment.
- Supports product selection, configuration discussion, and quotation/demo requests through the website contact channels.

## What BIOZAZ is not
- BIOZAZ is not described on the website as a medical laboratory or diagnostic clinic.
- Website content is informational; final product configuration, availability, pricing, and suitability should be confirmed with the BIOZAZ team.

## Public contact details (published)
- Website: https://www.biozaz.com/
- Email: info@biozaz.com
- Phone: +92 336 4446339
- Address: G2, 13A, Sindhi Muslim Cooperative Housing Society Cooperative Housing Society Block A Sindhi Muslim CHS (SMCHS), Karachi, 75400, Pakistan

## Important public pages
- Home: https://www.biozaz.com/
- About: https://www.biozaz.com/about
- Products: https://www.biozaz.com/products
- Ultrasound systems: https://www.biozaz.com/ultrasound
- Healthcare IT: https://www.biozaz.com/healthcare-it
- Diagnostic equipment: https://www.biozaz.com/diagnostic-equipment
- Solutions: https://www.biozaz.com/solutions
- PACS solution guide: https://www.biozaz.com/solutions/pacs
- DICOM viewer solution guide: https://www.biozaz.com/solutions/dicom-viewer
- Blog: https://www.biozaz.com/blog
- Glossary: https://www.biozaz.com/resources/glossary
- Contact: https://www.biozaz.com/contact
- Request a quote: https://www.biozaz.com/quote
- Book a demo: https://www.biozaz.com/demo
- Privacy policy: https://www.biozaz.com/privacy
- Terms: https://www.biozaz.com/terms

## Machine-readable resources
- Sitemap: https://www.biozaz.com/sitemap.xml
- Robots: https://www.biozaz.com/robots.txt
```

## Sitemap / Robots / Canonical Verification

- `GET /robots.txt` => `200`. Allows `/`; disallows `/admin`, `/admin/`, `/client`, `/client/`, `/login`, `/api/`; references sitemap `https://www.biozaz.com/sitemap.xml`.
- `GET /sitemap.xml` => `200`. Contains public pages including home, about, products, solutions, blog, glossary, legal pages, category pages, and product URLs.
- Homepage rendered canonical: `https://www.biozaz.com` (single canonical link). Sitemap home URL is also `https://www.biozaz.com` (consistent).
- Note: prior task asked to verify `https://www.biozaz.com/` (trailing slash). Rendered canonical/sitemap use the non-trailing-slash root URL; no URL-format change was made.

## Files Changed (This Task)

- `src/lib/site.js` — enriched existing Organization/WebSite JSON-LD with factual `@id`, description, contactPoint, and publisher reference.
- `public/llms.txt` — new factual LLM discovery file.
- `docs/audits/BIOZAZ_STRUCTURED_DATA_GEO_AUDIT.md` — this audit report.

## Lint / Build Results

- `npm run lint` (`eslint .`): PASS (exit code 0).
- `npm run build` (`next build`): PASS (exit code 0; production build completed).

## Remaining Factual Information Requiring Owner Confirmation

- Preferred public trademark styling (`Biozaz` vs `BiozazT`) is still noted as a TODO in `src/lib/site.js`.
- Confirm the published street address string is exactly as the company wants it displayed publicly (current source contains a repeated "Cooperative Housing Society" segment).
- Confirm whether any additional official public social profiles (beyond Instagram) should be added to `sameAs`.
- Confirm preferred canonical root URL format (`https://www.biozaz.com` vs `https://www.biozaz.com/`) before any global normalization change.
- No LocalBusiness schema added; owner should confirm if a specific, accurate business schema subtype is desired (only if factually supported and not a medical clinic/lab).
- No Product schema added; owner should confirm if any products have verifiable public offer/price/review data before enabling Product rich-result markup.
