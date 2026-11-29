-- EXECUTED 2026-11-29 — VERIFIED
-- Additive migration for the P0 enquiry workflow.
-- Owner approval was given for execution and subsequent deployment. No existing table or record was modified.
-- Executed in the Supabase SQL Editor for project hbtntnyxjdeddcdcoifj and verified read-only:
-- service role can read the table; anonymous access returns 401; end-to-end enquiry POST returns 201.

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
