# SEO / AEO / GEO Checklist (Biozaz)

## Implemented (code)
- [x] Canonical host configured in code: `https://www.biozaz.com` (`src/lib/site.js`).
- [x] Metadata base + title template via Next metadata (`src/app/layout.jsx`).
- [x] `robots.js` present; disallows `/admin`, `/client`, `/login`, `/api/`.
- [x] `sitemap.js` present; includes static routes, solutions, categories, blog posts, and product slugs (DB-backed when available).
- [x] JSON-LD helpers/components exist (`src/lib/site.js`, `src/components/JsonLd.jsx`) and JSON-LD is escaped.
- [x] Organization + WebSite JSON-LD in layout.
- [x] BreadcrumbList JSON-LD on key templates.
- [x] Blog Article JSON-LD includes required fields; `dateModified` omitted when no verified revision date exists.
- [x] Product pages emit `WebPage`/ItemPage-style schema (not fake Product/Offer/Review).
- [x] Visible blog publish dates added (index + post). No fake "updated" dates.
- [x] Solution pages include direct answer blocks (40-60 word target range).
- [x] Glossary page added for DICOM/PACS/RIS/HL7/VNA/zero-footprint viewer.
- [x] Empty public rating summary is hidden when there are no ratings.
- [x] Local JSON-LD sanity script: `scripts/validate-jsonld.js`.

## Still needs manual verification (owner)
- [ ] Vercel domain redirects: HTTP -> HTTPS and non-www -> www (single hop) in production.
- [ ] Confirm `NEXT_PUBLIC_SITE_URL` is set correctly in Vercel production/preview.
- [ ] Google Search Console domain property verified; sitemap submitted.
- [ ] Bing Webmaster Tools verified; sitemap submitted.
- [ ] Rich Results Test on home, a product page, a blog post, contact page.
- [ ] Google Business Profile alignment (name/address/phone/website/categories).
- [ ] Mobile CWV checks (PageSpeed Insights / CrUX) and Lighthouse (mobile + desktop).

## Content facts required before publishing (TODOs; no invention)
- [ ] Founding year (verifiable)
- [ ] Team/leadership bios (real)
- [ ] Client names/logos/counts (publishable permission)
- [ ] Certifications/accreditations (only if verifiable)
- [ ] Manufacturer-approved Canon Aplio Go clinical/cloud wording

## Do not claim
- No guaranteed rankings, AI citations, or "best/#1" claims without evidence.
- No fabricated prices, reviews, certifications, case studies, or medical outcomes.