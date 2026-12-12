# BIOZAZ Release Blockers (Local Audit)

**Date:** 2026-12-12  
**Decision:** NOT READY — BLOCKED

## Blocking / Approval-Required Items

1. **Production deploy parity (external)**
   - Read-only prod smoke failed `production_headers` (CSP nonce missing on live). Local build passes but prod is not verified as running current code.
   - Vercel CLI/gh not available in environment; Vercel project/env/domain not re-verified in this run.

2. **Apex -> www redirect (Vercel/domain config)**
   - `https://biozaz.com/` observed 307 temporary redirect to `https://www.biozaz.com/` (should be permanent 301/308).

3. **Supabase DB hardening (owner-approved SQL / privileged path)**
   - P1A (public schema default ACLs for `supabase_admin` tables+sequences) not executed: CLI DB role lacks authority for `supabase_admin`.
   - P2/P3/P4 remain (broad table/sequence/function grants, RLS gaps) — review/approve per table.
   - `2026-11-29-restrict-product-price-column.sql` not executed (premise mismatch); products privileges were corrected differently on prod earlier.

4. **Authenticated live security smoke (needs test accounts)**
   - No authorized admin + 2 client test accounts for RBAC/IDOR/logout/session/password-recovery checks.

5. **Owner input / content truth**
   - Manufacturer-approved Canon Aplio Go wording, trademark styling, founding year/team/leadership, publishable client names/counts, certifications/accreditations.

## Safe Local Fixes Completed
- Login route controlled fail-closed handling for auth throttle store outage (`src/app/api/auth/login/route.js`).
- Lint/tests/build passed locally.

## Exact Next Manual/External Steps (no secrets)
- Verify Vercel project/env for `prj_0MSO0VeW9kMHrZLatMhXJqzm2yrV` and configure apex->www permanent redirect.
- Deploy approved branch/code to preview/prod via approved process; run read-only smoke against deployed URL.
- Execute approved P1A `supabase_admin` default-ACL SQL via privileged Supabase path; run read-only post-verification queries.
- Run authenticated RBAC/IDOR/logout/password recovery smoke with authorized test accounts.
- Review/approve next DB hardening SQL (P2/P3/P4) per-table after evidence.