-- STATUS: PREPARED - NOT EXECUTED. Requires owner approval before running on staging/production.
-- Auth/security audit events (hashed identifiers only; no passwords/tokens/PII).

create table if not exists public.auth_audit_logs (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  event_type text not null,
  scope text not null,
  identifier_hash text,
  ip_hash text,
  path text,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists auth_audit_logs_created_at_idx on public.auth_audit_logs (created_at desc);
create index if not exists auth_audit_logs_event_type_idx on public.auth_audit_logs (event_type);
create index if not exists auth_audit_logs_identifier_hash_idx on public.auth_audit_logs (identifier_hash);

alter table public.auth_audit_logs enable row level security;
revoke all on public.auth_audit_logs from public, anon, authenticated;
