-- STATUS: PREPARED - NOT YET EXECUTED. Requires owner approval before running
-- in the Supabase SQL Editor. DDL returns no rows, which is expected.
--
-- Finding: an anonymous PostgREST client can currently read every column of
-- public.products, including client_price, with:
--   GET /rest/v1/products?select=id,client_price
-- This bypasses the application's protected /api/products/price endpoint.
--
-- Fix: replace the broad table-level SELECT grant for anon/authenticated with
-- an explicit column-level grant for the public catalogue fields only. The
-- service role keeps full access, so public pages and the protected pricing
-- endpoint continue to work unchanged. No rows, schema, users or files change.

revoke select on public.products from anon, authenticated;

grant select (
  id,
  name,
  category,
  slug,
  meta_title,
  meta_description,
  keywords,
  images,
  image_alts,
  short_specs,
  features,
  specs,
  full_details
) on public.products to anon, authenticated;

-- Verification (read-only, run after execution):
-- Expected: anon query for client_price returns 401/403, while the public
-- catalogue query still returns 200 with rows.
--   GET /rest/v1/products?select=id,client_price&limit=1  (anon)    -> 401/403
--   GET /rest/v1/products?select=id,name,slug&limit=1    (anon)    -> 200
--   GET /api/products/price?id=<id>                      (cookie)  -> unchanged
