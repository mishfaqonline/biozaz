# BIOZAZ Architecture Audit (Local)

**Date:** 2026-12-12

## Stack (actual)
- Next.js 16.1.6 App Router, React 18.3.1, JS/JSX only, Tailwind CSS 3.4.17
- Supabase (SSR auth cookies + service-role server client) / PostgreSQL
- Vercel target (not verified in this run)

## Structure (actual)
- `src/app`: routes/layouts/API handlers (public + admin + client portal)
- `src/components`: shared UI/public components
- `src/features/admin` and `src/features/client`: feature UI
- `src/lib`: auth/supabase/security/SEO/validation/utils
- `src/assets/products.js` + DB `products` table: dual product source (DB preferred, static fallback)
- `docs/migrations`, `docs/security`, `scripts`, `tests`

## Observations
- **Good:** clear App Router separation, server-side metadata helpers, reusable UI primitives, server-mediated uploads, public/private product field separation.
- **Duplication/risk:** login surface exists at both `/login` and `/client` (both render `ClientLoginForm`; `/client` is public sign-in by middleware exception). Duplicate slug/helper logic exists (`utils/slugify.js`, `lib/generateSEO.js`, `utils/slug.js`).
- **Client boundary:** many client components (expected for interactive portals/forms) but some public components are client-rendered; keep changes minimal.
- **Dead code candidate:** `src/utils/supabaseServer.js` appears unused (re-export only) — not removed (low-risk cleanup, but avoid unnecessary churn).

## Recommended Direction (target, not forced migration)
- Keep App Router; gradually group by route segments/features (`(public)`, `(auth)`, admin/client/api) only when touching files.
- Consolidate slug generation/normalization to one utility.
- Consolidate login entrypoint to `/login` (keep `/client` redirect/compat only if needed).
- Keep Supabase service-role access server-only and audited.