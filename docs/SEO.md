# SEO implementation notes

## Canonical domain

- Canonical site URL defaults to `https://www.biozaz.com` in `src/lib/site.js`.
- Deployments may override it with `NEXT_PUBLIC_SITE_URL`; no secret values are involved.
- Metadata, canonical tags, Open Graph URLs, JSON-LD, sitemap and robots all derive from this shared value instead of hard-coded domains.

## Structured data

- Organization and WebSite JSON-LD are emitted from shared metadata.
- Breadcrumbs and FAQ JSON-LD use absolute URLs from the canonical helper.
- Product pages emit `ItemPage` JSON-LD, not `Product` rich-result markup. Products are quotation-only and have no verified public price, product-specific review or rating, so `offers`, `review` and `aggregateRating` are intentionally not emitted.
- The products catalogue emits a `CollectionPage` with a URL-based `ItemList` of `ListItem` entries instead of nested `Product` entities.
- Product `brand`, database-id `sku` and duplicate images are no longer emitted in structured data.
- Blog `Article` JSON-LD includes the canonical article URL and a real raster publisher logo. It omits `dateModified` because no verified revision date exists.
- Client pricing is excluded from all public structured data.

## Public pages

Sitemap now includes public legal and lead routes: `/privacy`, `/terms`, `/quote`, `/demo`, alongside existing pages, categories, blog articles and products.

Robots disallows `/admin`, `/client`, `/login` and `/api/`; private portal layouts also set `robots: noindex, nofollow`.

## Content safeguards

- The homepage shows only an anonymous aggregate rating (average and count) from submitted feedback. Free-text messages and client identifiers are not public.
- Unsupported claims about 24/7 service, worldwide reach and certifications were removed or rewritten factually.
- Product pages include a note that specifications and warranty terms must be confirmed before procurement.

## Social sharing and measurement

- A generated `1200×630` Open Graph/Twitter image is served from `/opengraph-image` and `/twitter-image`. It uses factual Biozaz positioning only and replaces the logo as the default social preview.
- `NEXT_PUBLIC_GA4_MEASUREMENT_ID` enables GA4 when a valid `G-…` public measurement ID is supplied; no analytics scripts are rendered when it is blank.
- `NEXT_PUBLIC_SEARCH_CONSOLE_VERIFICATION` adds the `google-site-verification` meta tag when supplied. Neither value is a secret and both are documented in `.env.example`.

## Titles and metadata

- The root layout appends `| Biozaz` once. `buildMetadata` renders a title verbatim when it already contains the Biozaz brand, preventing `… | Biozaz | Biozaz` duplication.
- Generated product meta titles (`src/lib/generateSEO.js` and the admin auto-fill helper) no longer embed `– Biozaz`.
- Product Open Graph type is `website`; `product` is not a valid Next.js Open Graph type.

## Catalogue and solution indexing

- Product catalogue category/search parameters are shareable (`/products?category=…&search=…`) and the URL-based ItemList reflects the filtered set. Canonical remains `/products` to avoid parameter-based duplicate indexing.
- Dedicated, fact-based Healthcare IT solution guides exist under `/solutions` and are included in the sitemap. Actual paths are `/solutions/pacs`, `/solutions/dicom-viewer`, `/solutions/his-integration`, `/solutions/imaging-infrastructure` and `/solutions/support`.

## Remaining SEO work

- Reintroduce `Product` rich-result markup only when a product has a real public price/availability or genuine, visible, product-specific reviews or ratings.
- Resolve duplicate product URLs caused by differing database and static-fallback slugs before changing any stored slug.
- Add verified case studies and service pages only when factual content is available.
- Improve internal linking after any future product-content expansion.
