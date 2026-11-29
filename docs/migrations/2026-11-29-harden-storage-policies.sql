-- APPROVED by the project owner and executed in the Supabase SQL Editor on 2026-11-29.
-- DDL returns no rows, which is expected. Read-only checks confirmed the
-- is_admin() helper exists and that product/bucket data is unchanged.
-- This corrects permissions only: no tables, records, users, files or buckets
-- are deleted or rewritten. Existing image URLs remain valid.
--
-- Current problem: product_images_* lets any authenticated user insert,
-- update or delete any object in the bucket. The old names are dropped below
-- because Postgres combines policies with OR; leaving them in place would
-- keep the permissive grant active.

-- Reusable admin check. SECURITY DEFINER reads the role without depending on
-- the clients SELECT policy and cannot be called by anonymous users.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.clients
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Client photos: a client may only write objects inside their own folder.
-- Application paths must be clients/<auth.uid()>/<file>.
drop policy if exists "client_photos_insert_own" on storage.objects;
create policy "client_photos_insert_own"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'client-photos'
  and auth.uid() = owner
  and (storage.foldername(name))[1] = 'clients'
  and (storage.foldername(name))[2] = auth.uid()::text
  and lower(split_part(name, '.', -1)) in ('jpg', 'jpeg', 'png', 'webp')
);

drop policy if exists "client_photos_update_own" on storage.objects;
create policy "client_photos_update_own"
on storage.objects for update to authenticated
using (
  bucket_id = 'client-photos'
  and auth.uid() = owner
  and (storage.foldername(name))[2] = auth.uid()::text
);

drop policy if exists "client_photos_delete_own" on storage.objects;
create policy "client_photos_delete_own"
on storage.objects for delete to authenticated
using (
  bucket_id = 'client-photos'
  and auth.uid() = owner
  and (storage.foldername(name))[2] = auth.uid()::text
);

-- Admins may manage client photos under clients/admin/... for account forms.
drop policy if exists "client_photos_write_admin" on storage.objects;
create policy "client_photos_write_admin"
on storage.objects for all to authenticated
using (
  bucket_id = 'client-photos'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'clients'
)
with check (
  bucket_id = 'client-photos'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'clients'
  and lower(split_part(name, '.', -1)) in ('jpg', 'jpeg', 'png', 'webp')
);

-- Product images: writes are admin-only and restricted to products/... paths.
drop policy if exists "product_images_insert_auth" on storage.objects;
create policy "product_images_insert_admin"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'product-images'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'products'
  and lower(split_part(name, '.', -1)) in ('jpg', 'jpeg', 'png', 'webp')
);

drop policy if exists "product_images_update_auth" on storage.objects;
create policy "product_images_update_admin"
on storage.objects for update to authenticated
using (
  bucket_id = 'product-images'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'products'
);

drop policy if exists "product_images_delete_auth" on storage.objects;
create policy "product_images_delete_admin"
on storage.objects for delete to authenticated
using (
  bucket_id = 'product-images'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'products'
);

-- Read policies are intentionally unchanged so existing public image URLs
-- and the current admin/client views keep working.
