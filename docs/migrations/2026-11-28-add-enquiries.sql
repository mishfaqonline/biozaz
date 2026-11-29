-- APPROVED 2026-11-29 — NOT YET EXECUTED
-- Additive migration for the P0 enquiry workflow.
-- Owner approval was given for execution and subsequent deployment. No existing table or record is modified.
-- The local environment has no DDL path, so run this in the Supabase SQL Editor and then verify read-only.

create table if not exists public.enquiries (
  id bigserial primary key,
  type text not null check (type in ('contact', 'quote', 'demo')),
  name text not null,
  email text not null,
  phone text,
  organization text,
  product_id text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  source text not null default 'website',
  created_at timestamptz not null default now()
);

create index if not exists enquiries_created_at_idx
  on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx
  on public.enquiries (status);
create index if not exists enquiries_type_idx
  on public.enquiries (type);

-- Service role only. No anonymous or authenticated client policies are created.
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
