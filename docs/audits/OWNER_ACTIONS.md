# BIOZAZ Owner Actions (Exact)

**Status:** NOT READY - BLOCKED (local fixes/tests/build done; external/privileged items remain)

## 1) P1A DB execution (privileged path required)
- **Why blocked:** CLI DB role is not a member of `supabase_admin`; cannot ALTER DEFAULT PRIVILEGES for `supabase_admin`.
- **What to do:** Execute `docs/audits/sql/P1A_supabase_admin_default_acl_public.sql` via Supabase Dashboard SQL editor / Support-approved privileged path.
- **Do not:** run partially, do not run as `postgres` only, do not run on staging, do not execute other SQL.
- **Post-check:** run the file's post-verification query; expected **0 rows**.

## 2) DB hardening approvals (P2/P3/P4)
- Review and approve per-object SQL in `docs/audits/sql/` (P2, P3, P4).
- Run read-only pre-check queries first; confirm intended app access; then approve exact SQL.
- **Do not execute:** `docs/migrations/2026-11-29-restrict-product-price-column.sql` (wrong premise).

## 3) Vercel apex redirect (dashboard/config)
- No `vercel.json` apex rule found; apex->www appears dashboard/domain-managed.
- In Vercel Domains for `biozaz.com` / `www.biozaz.com`: set apex to redirect permanently to `https://www.biozaz.com` (308/301 permanent). Ensure single-hop.
- Verify: `curl -I https://biozaz.com/` shows permanent redirect to `https://www.biozaz.com/`.

## 4) Deploy + smoke re-run (after approval)
- Deploy approved commit(s) to Vercel production.
- CSP mode is controlled by env `CSP_ENFORCE` (`1` = enforcing, unset = report-only). Same nonce/directives in both modes.
- Re-run read-only smoke (rollout-tolerant): `node scripts/security-smoke.mjs`
- **Release gate (CSP enforcing required):** `node scripts/security-smoke.mjs --require-enforcing-csp` (or `SMOKE_REQUIRE_ENFORCING_CSP=1 node scripts/security-smoke.mjs`). With this flag/env, report-only CSP **FAILS**.
- For Vercel Deployment Protection on preview: set `VERCEL_BYPASS_SECRET` in process env only (never in files/logs). Smoke/QA scripts send `x-vercel-protection-bypass` header when set; they never print/write the value.
- Expect `production_headers` PASS and `anon_session_fail_closed` PASS.

## 5) Authenticated QA execution
- Run manual checklist: `tests/qa/rbac-idor.md` with authorized admin + 2 client test accounts.
- Optional local helper: `node tests/qa/rbac-idor.mjs --base-url=http://localhost:3000` (reads QA_* creds from env; refuses non-local unless explicit override).

## 6) Content/evidence (owner-provided only)
- Manufacturer-approved Canon Aplio Go wording/trademark styling.
- Founding year/team/leadership facts.
- Publishable client names/counts (with permission).
- Certifications/accreditations (only if verifiable).

## 7) SEO/GEO/security follow-up (from this run)
- Review `docs/audits/OWNER_INPUTS.md` and decide AI training-crawler policy (`TRAINING_CRAWLER_POLICY` in `src/app/robots.js`).
- Review draft buyer-guide content in `docs/content-drafts/` before any publication.
- Confirm canonical root URL preference (`https://www.biozaz.com` vs trailing slash).
- Enforce CSP in production after validation (`CSP_ENFORCE=1`).
- Submit sitemap in Google Search Console and Bing Webmaster Tools after production deploy.
- Review/claim Google Business Profile (factual NAP only).
- Backlinks/outreach: only real partnerships/directories; no spam.

## 8) AI assistant (before enabling in production)
- Default provider is `retrieval` (no API key, no external LLM). Retrieval uses lightweight in-memory per-IP/session limiting and **does not require** the DB rate-limit SQL.
- If enabling `anthropic` or `ollama` providers: apply `docs/migrations/2026-12-11-auth-rate-limits.sql` in target environment first (shared DB limiter + daily cap; fail-closed when missing). Verify with read-only SQL: `docs/audits/sql/2026-12-13_assistant_rate_limit_verify_not_executed.sql` (NOT EXECUTED).
- For LLM providers, set server env vars in Vercel Preview first (names only): `ASSISTANT_PROVIDER`, `ASSISTANT_MODEL`, and provider-specific key/URL (`ANTHROPIC_API_KEY` or `ASSISTANT_LLM_BASE_URL`). Keep `ASSISTANT_RATE_LIMIT_STORE` unset/default (`db_fail_closed`).
- Review `docs/content-drafts/privacy-assistant.md` with legal/owner before publishing.
- Do not enable conversation logging; SQL design only: `docs/audits/sql/2026-12-13_assistant_logs_not_executed.sql` (NOT EXECUTED).
- Collect real questions using `docs/audits/ASSISTANT_QUESTION_BANK_TEMPLATE.md` and run `scripts/assistant-misses.mjs` locally to extend `src/lib/assistant/lexicon.js`.
