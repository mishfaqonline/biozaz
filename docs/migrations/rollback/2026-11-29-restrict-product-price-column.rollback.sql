-- Rollback for docs/migrations/2026-11-29-restrict-product-price-column.sql
-- STATUS: PREPARED - NOT EXECUTED. Review before use.
-- Reverts to broad table SELECT grant (restores previous behavior; also re-exposes client_price to anon/authenticated).

grant select on public.products to anon, authenticated;

-- Verification after rollback (read-only):
--   GET /rest/v1/products?select=id,client_price&limit=1 (anon) should succeed again.
