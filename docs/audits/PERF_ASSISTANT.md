# Assistant Performance Note

Date: 2026-12-13  
Branch: `audit/seo-security`

## What was checked

- Attempted Lighthouse mobile (performance) on local production build:
  - `http://localhost:3193/` (home)
  - `http://localhost:3193/products/canon-aplio-go` (product)
- Command used (headless Chrome): `npx --yes lighthouse <url> --only-categories=performance --form-factor=mobile ...`
- Result: **Lighthouse failed in this environment** with `NO_NAVSTART` (trace/navigation error). No reliable before/after Lighthouse scores could be captured here.

## Widget performance safeguards (code-level)

- Widget is lazy-loaded via `next/dynamic(() => import("./AssistantWidget"), { ssr: false })` in `src/components/assistant/AssistantMount.jsx`.
- Widget is mounted only on public pages (same gating as analytics; not admin/client/login/reset).
- Widget UI is fixed-position overlay (`fixed bottom-24 ...` button, `fixed bottom-40 ...` panel) and does not reserve document flow space, so it should not cause CLS.
- No images/heavy assets loaded by widget; Urdu font is provided via Next/font variable already loaded in layout.
- Conversation state is in-memory only; no localStorage reads/writes for messages.

## Regression assessment

- **LCP:** No code path blocks initial render; widget is client-lazy-loaded (`ssr:false`). No LCP regression expected from widget code.
- **CLS:** Fixed-position UI; no layout-shifting placeholders. No CLS regression expected from widget code.
- **Action:** If Lighthouse becomes runnable in CI/local Chrome environment, capture before/after scores for `/` and a product page and attach JSON reports.

## Follow-up (owner/CI)

- Run Lighthouse mobile on preview/prod-like build and record LCP/CLS/INP.
- Confirm no CLS when opening the assistant panel on mobile.
