# BIOZAZ Owner Inputs Needed (Facts / Decisions)

This file lists facts and decisions that require owner confirmation. Do not publish invented values.

## Facts needed (only publish when verified)

- Preferred public trademark styling: `Biozaz` vs `BiozazT` (code TODO in `src/lib/site.js`).
- Founding year (only if verified).
- Team/leadership names and bios (only if owner-approved for public use).
- Canon relationship wording (e.g., authorized dealer/reseller/partner) — **do not publish "authorized dealer" claim without written confirmation**.
- Certifications/accreditations/regulatory clearances (CE/FDA/DRAP/ISO etc.) — only if verifiable; do not add to product pages until confirmed per product.
- Publishable client names/counts/logos (with permission only).
- Exact street-address formatting for public display (current address string contains repeated "Cooperative Housing Society" text).
- Any additional official public social profile URLs for `sameAs` (only official accounts).
- Product-level factual specs not currently in data: dimensions, power, frequency, channels, display size details, battery, operating conditions, regulatory clearances (render only when provided).

## Decisions needed

- Canonical root URL format preference: `https://www.biozaz.com` (current rendered/sitemap) vs `https://www.biozaz.com/` (trailing slash).
- AI training-crawler policy in `src/app/robots.js` (`TRAINING_CRAWLER_POLICY` constant): default is `allow` for `GPTBot`, `Google-Extended`, `CCBot`. Set to `disallow` if owner wants to block training crawlers while allowing search/answer crawlers.
- Whether to publish draft buyer-guide articles after owner review (drafts in `docs/content-drafts/`).
- Whether to enable Product JSON-LD rich-result markup when verifiable offer/price/review data exists (currently no fake offers/prices/reviews/ratings are emitted).

## Content drafts (owner review required before publishing)

- `docs/content-drafts/ultrasound-buying-checklist.md`
- `docs/content-drafts/pacs-dicom-basics.md`
- `docs/content-drafts/installation-and-training-questions.md`
- `docs/content-drafts/questions-before-requesting-quote.md`
