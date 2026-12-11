# Worktree Review (read-only)

Generated: 2026-03-11 (local audit, no commits/pushes/deploys)
Branch: `audit/seo-security` (dirty, carried over from existing uncommitted work)

## Scope / method
- Reviewed `git status --short`, `git diff --stat`, and targeted `git diff --unified` for each changed area.
- No files were staged/committed. No destructive git commands used.
- Risk is relative to staging publish safety (security, data exposure, auth/session, SEO correctness, behavior regressions).

## File-by-file review

| Path | What changed (from diff) | Concern | Risk | Recommendation |
|---|---|---|---|---|
| `docs/PROJECT_AUDIT.md` | Added 2026-12-06 status note (lint/build/smoke/SEO fixes) to historical audit. | docs | low | keep |
| `docs/SECURITY.md` | Added 2026-12-06 note: public feedback API returns aggregate only. | docs/security | low | keep |
| `docs/SEO.md` | Added 2026-12-06 SEO/AEO changes (ItemPage, canonical/metadata, sitemap/robots, JSON-LD policy). | docs/seo | low | keep |
| `next.config.js` | Added dev-only LAN `allowedDevOrigins` auto-allowlist (uses `os.networkInterfaces()`; can be extended via `ALLOWED_DEV_ORIGINS`). No prod secret/runtime behavior change. | dev tooling/config | medium | needs-review (dev-only convenience; confirm desired in repo) |
| `package.json` | Added test scripts (`test:admin-users`, `test:feedback-privacy`, `test:support-warranty`). No dep changes. | tooling/tests | low | keep |
| `scripts/security-smoke.mjs` | Smoke script hardened: login via POST form, checks client redirect/session, checks login route not 500, handles feedback aggregate shape. | security test tooling | low | keep |
| `tailwind.config.js` | Added admin design tokens/colors/shadows/util classes. | UI | low | keep |
| `src/app/globals.css` | Added large admin design-system CSS/utilities/animations. | UI | medium | needs-review (large style surface; visual regression risk) |
| `src/middleware.js` | Added nonce CSP, CSRF/origin checks for mutating API requests, internal access-token forwarding, Turnstile CSP allowlist, HSTS includes `preload`. | security/auth | high | needs-review (security-critical; HSTS preload/CSP rollout needs confirmation) |
| `src/app/api/auth/login/route.js` | Replaced basic limiter with login-specific throttling, progressive delay, Turnstile verify path, hashed audit logging, generic errors. | auth/security | high | needs-review (security-critical; has fallback/behavior details to confirm) |
| `src/app/api/auth/session/route.js` | Session endpoint now decodes JWT payload from middleware-injected token (no Supabase `getUser()` call). | auth/session stability | high | needs-review (trust boundary relies on middleware stripping/injecting header) |
| `src/lib/useAuth.js` | Throttles refresh (15s), avoids clearing user on transient failures, uses session endpoint; signIn posts form; auth change handling updated. | auth/session stability | high | needs-review (fixes flicker but changes auth UX behavior) |
| `src/components/ClientLoginForm.jsx` | Generic login errors, progressive delay handling, optional Turnstile widget/submit gating, mounted check. | auth/UI | medium | keep (depends on Turnstile env vars) |
| `src/components/Navbar.jsx` | Public nav label "Login" -> "Client portal"; avatar initials fallback; uses shared brand name constant. | UI/branding | low | keep |
| `src/app/login/page.jsx` | Uses `main#main-content`; metadata/index settings present (noindex). | SEO/a11y | low | keep |
| `src/app/client/page.jsx` | Switched wrapper to `main#main-content`. | a11y | low | keep |
| `src/app/layout.jsx` | Centralized brand/site JSON-LD/metadata values via `src/lib/site.js`. | SEO/branding | low | keep |
| `src/lib/site.js` | Centralized brand/legal/site constants + JSON-LD builders; logo/URLs. | SEO/branding | medium | keep (fact source; TODOs remain elsewhere) |
| `src/lib/generateSEO.js` | Removed description ellipsis truncation; optional slug in generated SEO. | SEO | low | keep |
| `src/components/Breadcrumbs.jsx` | Added semantic `<ol>/<li>` structure. | SEO/a11y | low | keep |
| `src/components/Footer.jsx` | Uses shared brand/legal constants and `LEGAL_ENTITY_NAME` display. | branding/legal | low | keep |
| `src/components/HomeSupportAndRatings.jsx` | Hides public rating summary when count is 0. | SEO/content trust | low | keep |
| `src/components/ProductsSection.jsx` | Fixes `next/image fill` parent positioning (`relative block h-full w-full`). | UI bugfix | low | keep |
| `src/assets/products.js` | Softened Canon Aplio Go claim with `TODO(owner): manufacturer-approved wording`. | content/legal-risk | medium | keep (contains TODO; requires owner-approved copy) |
| `src/content/solutions.js` | Added `directAnswer` blocks for solution pages. | SEO/AEO content | medium | needs-review (content claims should be owner-reviewed) |
| `src/components/SolutionPage.jsx` | Renders direct-answer block on solution pages. | SEO/AEO UI | low | keep |
| `src/app/solutions/page.jsx` | Links to glossary page. | SEO/internal linking | low | keep |
| `src/app/sitemap.js` | Adds glossary URL to sitemap. | SEO | low | keep |
| `src/app/blog/page.jsx` | Blog listing shows visible publish dates and author label. | SEO/AEO trust | low | keep |
| `src/app/blog/[slug]/page.jsx` | Adds article author/publisher names, published/modified dates, image metadata; JSON-LD alignment. | SEO/AEO | medium | keep (verify rendered JSON-LD) |
| `src/app/products/page.jsx` | Removed custom H1 font/markup styling tweaks (uses standard heading classes). | UI/SEO | low | keep |
| `src/app/products/[slug]/page.jsx` | Uses shared `brand` name; metadata/schema adjustments. | SEO | medium | needs-review (ensure no Product/Offer rich-result claims added) |
| `src/app/not-found.jsx` | Adds `robots: noindex, nofollow` metadata and `main#main-content`. | SEO | low | keep |
| `src/app/privacy/page.jsx` | Main landmark/id tweak. | a11y | low | keep |
| `src/app/terms/page.jsx` | Main landmark/id tweak. | a11y | low | keep |
| `src/app/demo/page.jsx` | Main landmark/id tweak. | a11y | low | keep |
| `src/app/quote/page.jsx` | Main landmark/id tweak. | a11y | low | keep |
| `src/app/globals.css` | (see above) | UI | medium | needs-review |
| `src/app/api/products/route.js` | Major validation/normalization for admin product CRUD; parse JSON safely; field length/shape checks; strips unexpected id/slug/price behavior; safe SEO merge. | security/API correctness | high | needs-review (behavior change; impacts admin product editing) |
| `src/app/api/admin-users/route.js` | Admin-user API refactor: rate limits, safe error handling, serializes check/delete, audit logging, validation helpers. | security/admin | high | needs-review (security-critical) |
| `src/app/api/support/route.js` | Uses support helpers, inserts ticket numbers safely, notification schema aligned (`message/link`), safer status update parsing. | security/API correctness | medium | keep (needs smoke test) |
| `src/app/api/support/track/route.js` | Escapes LIKE pattern for ticket lookup. | security | medium | keep |
| `src/app/api/feedback/public/route.js` | Public feedback endpoint now returns aggregate ratings only (no messages/identifiers) + rate limit. | privacy/security | high | keep (good hardening; verify frontend consumers) |
| `src/app/api/feedback/route.js` | Minor import/handling change for rate limiting support. | security/API | low | keep |
| `src/app/api/warranties/route.js` | Status validation helper; safer notification insert; avoids failing warranty create on notification failure. | API correctness | medium | keep |
| `src/app/api/notifications/warranty-reminders/route.js` | Uses `deliverWarrantyReminder` helper; returns counts; only marks sent when delivered/recorded. | reliability/security | medium | keep (needs review of helper) |
| `src/features/admin/AdminPage.jsx` | Large admin UI refactor (state/effects/panels/toasts/confirm flows). | UI/admin behavior | high | needs-review (large behavioral/UI change) |
| `src/features/admin/components/AdminClientPanel.jsx` | Admin client panel UI refactor/props changes. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminFeedbackPanel.jsx` | Admin feedback panel UI refactor. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminHeader.jsx` | New/changed admin header. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminProductFormPanel.jsx` | Large product form panel refactor. | UI/admin | high | needs-review (product admin workflow risk) |
| `src/features/admin/components/AdminProductListPanel.jsx` | Large product list panel refactor. | UI/admin | high | needs-review |
| `src/features/admin/components/AdminSidebar.jsx` | Admin sidebar refactor/navigation. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminStats.jsx` | Admin stats UI refactor. | UI/admin | low | keep |
| `src/features/admin/components/AdminSupportPanel.jsx` | Large support panel refactor. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminUserDrawer.jsx` | Large user drawer refactor. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminUsersPanel.jsx` | Large users panel refactor. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminWarrantyPanel.jsx` | Large warranty panel refactor. | UI/admin | medium | needs-review |
| `src/features/client/ClientDashboardPage.jsx` | Large client dashboard UI refactor. | UI/client | high | needs-review (customer-facing behavior) |
| `src/components/AboutPage.jsx` | Minor markup/content structure tweak. | UI/content | low | keep |
| `src/components/ContactPage.jsx` | Minor UI/copy structure tweak. | UI/content | low | keep |
| `src/components/CategoryPage.jsx` | Minor UI/SEO structure tweak. | UI/SEO | low | keep |
| `src/features/admin/components/AdminQuickActions.jsx` (deleted in diff context? not listed as modified) | N/A | - | - | - |

### Untracked files

| Path | What changed (from inspection) | Concern | Risk | Recommendation |
|---|---|---|---|---|
| `BingSiteAuth.xml` | Bing webmaster verification token file. Public verification artifact (not API secret) but site-specific. | SEO ops | medium | needs-review (confirm intended to publish in repo/site root) |
| `docs/audit/BASELINE.md` | Phase 0 baseline evidence. | docs/audit | low | keep |
| `docs/audit/CHANGES.md` | Change log for audit work; includes TODO/manual actions. | docs/audit | low | keep |
| `docs/migrations/2026-12-11-auth-rate-limits.sql` | Prepared migration for login rate-limit table/functions; service_role-only grants; no destructive SQL. | migration/security | high | needs-review (must not execute without approval; staging first) |
| `docs/migrations/2026-12-11-auth-audit-logs.sql` | Prepared migration for auth audit log table; RLS + revoked grants; no destructive SQL. | migration/security | medium | needs-review (staging first) |
| `docs/security/RUNBOOK.md` | Security runbook (env names only). | docs/security | low | keep |
| `docs/seo/CHECKLIST.md` | SEO/AEO checklist/TODOs. | docs/seo | low | keep |
| `scripts/validate-jsonld.js` | JSON-LD validation helper script. | tooling/SEO | low | keep |
| `src/app/resources/glossary/page.jsx` | New glossary page (AEO/support content) with metadata/JSON-LD. | SEO/content | medium | needs-review (content facts/claims owner review) |
| `src/features/admin/components/AdminCharts.jsx` | New admin chart component (client-side visual). | UI/admin | low | keep |
| `src/features/admin/components/AdminConfirmDialog.jsx` | New confirm dialog component. | UI/admin | low | keep |
| `src/features/admin/components/AdminDashboard.jsx` | New admin dashboard panel/component. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminEmptyState.jsx` | New empty state component. | UI/admin | low | keep |
| `src/features/admin/components/AdminEnquiriesPanel.jsx` | New enquiries panel. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminPageHeader.jsx` | New admin page header component. | UI/admin | low | keep |
| `src/features/admin/components/AdminPagination.jsx` | New pagination component. | UI/admin | low | keep |
| `src/features/admin/components/AdminPanel.jsx` | New panel wrapper component. | UI/admin | low | keep |
| `src/features/admin/components/AdminShell.jsx` | New admin shell/layout component. | UI/admin | medium | needs-review |
| `src/features/admin/components/AdminStatCard.jsx` | New stat card component. | UI/admin | low | keep |
| `src/features/admin/components/AdminStatusBadge.jsx` | New status badge component. | UI/admin | low | keep |
| `src/features/admin/components/AdminToasts.jsx` | New toast system. | UI/admin | low | keep |
| `src/features/admin/components/AdminToolbar.jsx` | New toolbar component. | UI/admin | low | keep |
| `src/features/admin/components/adminNav.js` | Admin nav config. | UI/admin | low | keep |
| `src/features/admin/components/useCountUp.js` | Small animation hook. | UI/admin | low | keep |
| `src/lib/adminUsers.js` | Admin user helper logic (validation/audit patch/delete rules). | security/admin | high | needs-review |
| `src/lib/authAudit.js` | Hashed auth audit logger (no raw passwords/tokens intended). | security | medium | keep |
| `src/lib/authRateLimit.js` | Login rate-limit/Turnstile verifier; DB-backed with in-memory fallback. | security/auth | high | needs-review |
| `src/lib/feedbackPrivacy.js` | Public rating aggregate sanitizer. | privacy/security | low | keep |
| `src/lib/supportWarranty.js` | Support/warranty helper logic (ticket numbering, status validation, reminder delivery). | API/reliability | medium | needs-review |
| `tests/adminUsers.test.mjs` | Unit tests for admin user helpers. | tests | low | keep |
| `tests/feedbackPrivacy.test.mjs` | Unit tests for feedback privacy aggregate. | tests | low | keep |
| `tests/supportWarranty.test.mjs` | Unit tests for support/warranty helpers. | tests | low | keep |

## Suspicious / must-confirm before any commit
- `BingSiteAuth.xml` (untracked): Bing site verification file. Not a secret API key, but confirm it is intended for this repo/deployment path.
- `next.config.js`: dev LAN origin allowlist is convenient but should be confirmed (dev-only). No secrets.
- `src/middleware.js`: contains HSTS `preload` and enforcing CSP; both are security-sensitive rollout choices.
- `src/app/api/auth/session/route.js`: trusts middleware-injected `x-sb-access-token` after middleware strips incoming header; this is acceptable only if middleware invariant holds on all matched routes. Needs focused review.
- No obvious secret values found in tracked diffs; `.env.example` contains env var names only. (See Step 2 report in chat.)

## Proposed logical commit groups (for review only - DO NOT COMMIT)

1. **Auth/session stability + login hardening**
   - `src/lib/useAuth.js`
   - `src/app/api/auth/session/route.js`
   - `src/app/api/auth/login/route.js`
   - `src/lib/authRateLimit.js`
   - `src/lib/authAudit.js`
   - `src/components/ClientLoginForm.jsx`
   - `src/components/Navbar.jsx` (label change can be split, but small/related UX)
   - `src/middleware.js` (CSRF/CSP/token forwarding; security-critical)
   - `src/app/login/page.jsx`
   - `src/app/client/page.jsx`
   - `docs/security/RUNBOOK.md`
   - `docs/migrations/2026-12-11-auth-rate-limits.sql`
   - `docs/migrations/2026-12-11-auth-audit-logs.sql`

2. **Public/API hardening (non-auth)**
   - `src/app/api/products/route.js`
   - `src/app/api/admin-users/route.js`
   - `src/app/api/support/route.js`
   - `src/app/api/support/track/route.js`
   - `src/app/api/feedback/public/route.js`
   - `src/app/api/feedback/route.js`
   - `src/app/api/warranties/route.js`
   - `src/app/api/notifications/warranty-reminders/route.js`
   - `src/lib/adminUsers.js`
   - `src/lib/feedbackPrivacy.js`
   - `src/lib/supportWarranty.js`
   - `tests/adminUsers.test.mjs`
   - `tests/feedbackPrivacy.test.mjs`
   - `tests/supportWarranty.test.mjs`
   - `scripts/security-smoke.mjs`

3. **SEO/AEO/metadata/schema/content safety**
   - `src/lib/site.js`
   - `src/lib/generateSEO.js`
   - `src/app/layout.jsx`
   - `src/app/sitemap.js`
   - `src/app/blog/page.jsx`
   - `src/app/blog/[slug]/page.jsx`
   - `src/app/products/[slug]/page.jsx`
   - `src/app/products/page.jsx`
   - `src/app/solutions/page.jsx`
   - `src/app/resources/glossary/page.jsx`
   - `src/components/SolutionPage.jsx`
   - `src/components/Breadcrumbs.jsx`
   - `src/components/Footer.jsx`
   - `src/components/HomeSupportAndRatings.jsx`
   - `src/content/solutions.js`
   - `src/assets/products.js`
   - `src/app/not-found.jsx`
   - `scripts/validate-jsonld.js`
   - `docs/seo/CHECKLIST.md`
   - `docs/SEO.md`

4. **UI/layout/a11y fixes (public)**
   - `src/components/ProductsSection.jsx`
   - `src/components/AboutPage.jsx`
   - `src/components/ContactPage.jsx`
   - `src/components/CategoryPage.jsx`
   - `src/app/privacy/page.jsx`
   - `src/app/terms/page.jsx`
   - `src/app/demo/page.jsx`
   - `src/app/quote/page.jsx`

5. **Admin dashboard refactor (large UI change)**
   - `src/features/admin/AdminPage.jsx`
   - `src/features/admin/components/*` (all modified + new admin component files)
   - `src/app/globals.css`
   - `tailwind.config.js`

6. **Client dashboard refactor**
   - `src/features/client/ClientDashboardPage.jsx`

7. **Docs/audit artifacts (no runtime impact)**
   - `docs/audit/BASELINE.md`
   - `docs/audit/CHANGES.md`
   - `docs/PROJECT_AUDIT.md`
   - `docs/SECURITY.md`

8. **Needs explicit confirmation before grouping**
   - `BingSiteAuth.xml` (SEO verification artifact; confirm intended)
   - `next.config.js` (dev LAN convenience; confirm intended)
   - `package.json` (only test scripts; can go with group 2 or tests)

## Files that do not fit cleanly / need review before commit
- `BingSiteAuth.xml` - untracked verification file; confirm domain/ownership and desired publish location.
- `next.config.js` - dev-only network convenience; low risk but unrelated to security/SEO hardening.
- `src/middleware.js` - spans auth + CSP + CSRF; security-critical and should be reviewed separately.
- `src/app/api/auth/session/route.js` - behavior change tied to middleware invariant; review with middleware.
- Large admin/client refactors (groups 5/6) - high regression risk, not "small" changes; should not be mixed with security/SEO fixes.

## Notes
- No commit was created. No files were staged.
- This review does not claim production safety; it identifies staging/publish risks and grouping.
