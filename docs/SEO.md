# SEO implementation notes

## Canonical domain

- Canonical site URL defaults to `https://www.biozaz.com` in `src/lib/site.js`.
- Deployments may override it with `NEXT_PUBLIC_SITE_URL`; no secret values are involved.
- Metadata, canonical tags, Open Graph URLs, JSON-LD, sitemap and robots all derive from this shared value instead of hard-coded domains.

## Structured data

- Organization and WebSite JSON-LD are emitted from shared metadata.
- Breadcrumbs and FAQ JSON-LD use absolute URLs from the canonical helper.
- Product JSON-LD no longer hard-codes `brand: Biozaz` for manufacturer-named products. It identifies Biozaz as the seller and leaves manufacturer branding to verified product data.
- Client pricing is excluded from all public structured data.

## Public pages

Sitemap now includes public legal and lead routes: `/privacy`, `/terms`, `/quote`, `/demo`, alongside existing pages, categories, blog articles and products.

Robots disallows `/admin`, `/client`, `/login` and `/api/`; private portal layouts also set `robots: noindex, nofollow`.

## Content safeguards

- Ratings shown on the homepage are calculated from submitted feedback; the former fixed `4.8/5` value was removed.
- Unsupported claims about 24/7 service, worldwide reach and certifications were removed or rewritten factually.
- Product pages include a note that specifications and warranty terms must be confirmed before procurement.

## Pending SEO work

- Add a dedicated social sharing image instead of using the logo as the default Open Graph image.
- Add optional GA4 and Search Console verification hooks when measurement IDs are supplied.
- Product catalogue category/search parameters are now shareable (`/products?category=…&search=…`) and ItemList JSON-LD reflects the filtered set. Canonical remains `/products` to avoid parameter-based duplicate indexing.
- Dedicated, fact-based Healthcare IT solution guides now exist under `/solutions` and are included in the sitemap. Services/case-studies pages should only be added when verified content is available.
