# Supabase RLS Checklist (Biozaz)

Do not weaken or change policies without reviewing data exposure impact.

## Required checks (every table)
- [ ] RLS enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`).
- [ ] No table exposed to `anon`/`authenticated` without an explicit policy.
- [ ] SELECT policies limit rows to owner/admin as intended.
- [ ] INSERT/UPDATE/DELETE policies require authenticated user and ownership/admin checks.
- [ ] Service role usage is server-only (never in client bundle).
- [ ] Storage buckets: public only for intended public assets; private buckets require signed URLs.
- [ ] Policies tested with anon key (should fail for private data) and authenticated user (should only see own rows).

## Tables to review in this project
- `products` (public read intended? verify columns exposed)
- `clients` / profiles (must be owner/admin only)
- `enquiries` / contact/demo/quote submissions (admin/service only)
- `support` tickets (owner/admin only)
- `feedback` (public create only if intended; read restricted)
- `warranties` / `notifications` / `notification_settings` (owner/admin only)
- any `assistant`/chat logs (if stored): no PII leakage, retention limit

## Verification steps
1. In Supabase SQL editor, list tables with RLS disabled.
2. List policies per table.
3. Test with anon key from outside app.
4. Test with normal authenticated user (cannot read others' rows).
5. Confirm server routes using service role validate auth/role before writes.

## Evidence to record
- Date reviewed
- Reviewer
- Tables checked
- Policy changes (if any)
- Test results
