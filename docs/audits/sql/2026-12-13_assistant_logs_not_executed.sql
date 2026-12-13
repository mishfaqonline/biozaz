-- NOT EXECUTED. DESIGN ONLY.
-- Assistant conversation log table (optional). DO NOT RUN without owner/legal/privacy approval.
-- Application code path must remain OFF by default.

create table if not exists public.assistant_conversation_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_hash text not null,
  ip_hash text not null,
  language text not null check (language in ('en','ur','auto')),
  consent_given boolean not null default false,
  user_message text,
  assistant_reply text,
  metadata jsonb not null default '{}'::jsonb
);

alter table public.assistant_conversation_logs enable row level security;

-- No public access. Admin-only read via service role / explicit admin policy (define per project policy model).
drop policy if exists "assistant_logs_admin_read" on public.assistant_conversation_logs;
create policy "assistant_logs_admin_read"
on public.assistant_conversation_logs
for select
using (
  exists (
    select 1 from public.clients c
    where c.id = auth.uid() and c.role = 'admin'
  )
);

-- Retention: delete rows older than 30 days (run via scheduled job only after approval).
-- delete from public.assistant_conversation_logs where created_at < now() - interval '30 days';
