# SEO/GEO Baseline (Local Rendered HTML)

Date: 2026-12-13  
Branch: `audit/seo-security`  
Source: local production build (`npm run build` + `next start -p 3197`), rendered HTML fetched via PowerShell.

## Baseline Checks

- `npm run lint`: PASS
- `npm run test:admin-users`: PASS (15/15)
- `npm run test:feedback-privacy`: PASS (4/4)
- `npm run test:support-warranty`: PASS (11/11)
- `npm run test:smoke`: PASS (15/15) against local build
- `npm run build`: PASS

## Rendered Page Snapshot

| Page | Status | Title | Desc len | Canonical | H1 count | JSON-LD |
|---|---:|---|---:|---|---:|---|
| `/` | 200 | Medical Equipment & Healthcare IT \| BIOZAZ | 143 | https://www.biozaz.com | 1 | Organization, WebSite, BreadcrumbList, FAQPage |
| `/products` | 200 | Medical Equipment Products, Ultrasound and Healthcare IT \| Biozaz | 136 | https://www.biozaz.com/products | 1 | Organization, WebSite, CollectionPage, BreadcrumbList |
| `/products/canon-aplio-go` | 200 | Canon Aplio Go \| Ultrasound - Biozaz | 155 | https://www.biozaz.com/products/canon-aplio-go | 1 | Organization, WebSite, ItemPage, BreadcrumbList, FAQPage |
| `/products/biozaz-web-based-pacs-dicom-viewer` | 200 | BIOZAZ Web-Based PACS & DICOM Viewer \| Biozaz | 128 | https://www.biozaz.com/products/biozaz-web-based-pacs-dicom-viewer | 1 | Organization, WebSite, ItemPage, BreadcrumbList, FAQPage |
| `/about` | 200 | About Biozaz Medical Equipment and Healthcare Technology | 109 | https://www.biozaz.com/about | 1 | Organization, WebSite, AboutPage |
| `/contact` | 200 | Contact Biozaz for Medical Equipment Quotes | 117 | https://www.biozaz.com/contact | 1 | Organization, WebSite, ContactPage |
| `/this-page-does-not-exist-xyz` | 404 | Page Not Found \| Biozaz | 45 | https://www.biozaz.com | 1 | Organization, WebSite |
| `/robots.txt` | 200 | n/a | n/a | n/a | n/a | disallows /admin,/client,/login,/api; sitemap declared |
| `/sitemap.xml` | 200 | n/a | n/a | n/a | n/a | public URLs only observed |
| `/llms.txt` | 200 | n/a | n/a | n/a | n/a | factual llms.txt present |

## Key Baseline Issues (inputs for phases)

- Ultrasound product meta/OG description is truncated mid-sentence and repeats product name ("Canon Aplio Go: Canon Aplio Go..." / ends "...scan assis...").
- Product detail page renders overview after "What to confirm" and has no real "Related products" heading; specs table has no header row and uses raw keys (e.g. `imagingModes`).
- Product detail gallery can duplicate images (same file) and QR image alt is generic ("Product QR code"); OG image alt is title-like, not descriptive.
- Quote/demo links use numeric product id (`?product=5`) instead of slug; form/handlers need slug support while accepting legacy numeric ID.
- Home FAQ uses `<details>/<summary>` (not H3 headings). No answer-first intro sentence under H1.
- 404 page is noindex (good) but inherits layout default OG title/description (old default title) and has canonical pointing to homepage.
- robots.txt has single `*` rule; no explicit AI crawler policy section / no easy policy constant. No `/.well-known/security.txt`.
- No `scripts/seo-check.mjs` / `test:seo` script.
- llms.txt is static/factual but not generated from product data.
- No Resources index/articles published (footer links to `/resources/glossary` only; no `/resources` index).
- Some pages have short descriptions (<120 chars) (about/contact/404).
- Security headers/CSP report endpoint/cookie review needs code-level verification.

## Notes

- No DB/SQL run. No secrets printed. No production changes.
- Baseline reflects local rendered output, not live production crawl/index state.
