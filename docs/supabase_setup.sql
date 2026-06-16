-- Clients profile table
create table if not exists public.clients (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  name text not null,
  contact text not null,
  contact_email text not null,
  hospital_name text not null,
  address text not null,
  role text not null default 'client',
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clients_email_idx on public.clients (email);

-- Migration block for existing tables (safe to re-run)
alter table public.clients
  add column if not exists role text default 'client';

-- Update updated_at on change
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_clients_updated_at on public.clients;
create trigger set_clients_updated_at
before update on public.clients
for each row execute function public.set_updated_at();

-- Admin audit logs
create table if not exists public.admin_audit_logs (
  id bigserial primary key,
  admin_id uuid not null references auth.users(id) on delete set null,
  action text not null,
  target_user_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_admin_id_idx on public.admin_audit_logs (admin_id);
create index if not exists admin_audit_logs_target_user_idx on public.admin_audit_logs (target_user_id);

-- RLS policies
alter table public.clients enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Clients can read/update their own profile
drop policy if exists "clients_select_own" on public.clients;
create policy "clients_select_own"
on public.clients for select
using (auth.uid() = id);

drop policy if exists "clients_update_own" on public.clients;
create policy "clients_update_own"
on public.clients for update
using (auth.uid() = id)
with check (auth.uid() = id and role = 'client');

-- Only service role can access audit logs (no client-facing policies)
revoke all on public.admin_audit_logs from anon, authenticated;

-- Warranty tracking
create table if not exists public.warranties (
  id bigserial primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  product_name text not null,
  serial_number text,
  purchase_date date,
  warranty_start date,
  warranty_end date,
  status text not null default 'active',
  ticket_number text,
  notes text,
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now()
);

-- Migration block for existing warranties (safe to re-run)
alter table public.warranties
  add column if not exists reminder_sent_at timestamptz;

create index if not exists warranties_client_id_idx on public.warranties (client_id);
create index if not exists warranties_end_idx on public.warranties (warranty_end);
create index if not exists warranties_reminder_sent_idx on public.warranties (reminder_sent_at);

-- Support tickets
create table if not exists public.support_tickets (
  id bigserial primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  ticket_number text unique,
  subject text not null,
  priority text not null default 'normal',
  status text not null default 'open',
  message text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migration block for existing support_tickets (safe to re-run)
alter table public.support_tickets
  add column if not exists ticket_number text;
create index if not exists support_tickets_client_id_idx on public.support_tickets (client_id);
create unique index if not exists support_tickets_ticket_number_idx
  on public.support_tickets (ticket_number);

drop trigger if exists set_support_tickets_updated_at on public.support_tickets;
create trigger set_support_tickets_updated_at
before update on public.support_tickets
for each row execute function public.set_updated_at();

-- Feedback
create table if not exists public.feedback (
  id bigserial primary key,
  client_id uuid not null references public.clients(id) on delete cascade,
  rating int not null check (rating >= 1 and rating <= 5),
  message text,
  created_at timestamptz not null default now()
);

create index if not exists feedback_client_id_idx on public.feedback (client_id);

-- Notifications
create table if not exists public.notifications (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  link text,
  type text not null default 'info',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_id_idx on public.notifications (user_id);
create index if not exists notifications_is_read_idx on public.notifications (is_read);

-- Notification settings
create table if not exists public.notification_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  in_app boolean not null default true,
  email boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS for client-facing tables
alter table public.warranties enable row level security;
alter table public.support_tickets enable row level security;
alter table public.feedback enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_settings enable row level security;

-- Clients can view their own warranties
drop policy if exists "warranties_select_own" on public.warranties;
create policy "warranties_select_own"
on public.warranties for select
using (auth.uid() = client_id);

-- Clients can manage their own support tickets
drop policy if exists "support_select_own" on public.support_tickets;
create policy "support_select_own"
on public.support_tickets for select
using (auth.uid() = client_id);

drop policy if exists "support_insert_own" on public.support_tickets;
create policy "support_insert_own"
on public.support_tickets for insert
with check (auth.uid() = client_id);

drop policy if exists "support_update_own" on public.support_tickets;
create policy "support_update_own"
on public.support_tickets for update
using (auth.uid() = client_id);

-- Clients can submit and view their own feedback
drop policy if exists "feedback_select_own" on public.feedback;
create policy "feedback_select_own"
on public.feedback for select
using (auth.uid() = client_id);

drop policy if exists "feedback_insert_own" on public.feedback;
create policy "feedback_insert_own"
on public.feedback for insert
with check (auth.uid() = client_id);

-- Users can read/update their own notifications
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
on public.notifications for select
using (auth.uid() = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
on public.notifications for update
using (auth.uid() = user_id);

-- Users can manage their own notification settings
drop policy if exists "notification_settings_select_own" on public.notification_settings;
create policy "notification_settings_select_own"
on public.notification_settings for select
using (auth.uid() = user_id);

drop policy if exists "notification_settings_update_own" on public.notification_settings;
create policy "notification_settings_update_own"
on public.notification_settings for update
using (auth.uid() = user_id);

drop policy if exists "notification_settings_insert_own" on public.notification_settings;
create policy "notification_settings_insert_own"
on public.notification_settings for insert
with check (auth.uid() = user_id);

-- Migration block for existing tables (safe to re-run)
alter table public.admin_audit_logs
  add column if not exists ip_address text;
alter table public.admin_audit_logs
  add column if not exists user_agent text;
alter table public.notification_settings
  add column if not exists created_at timestamptz default now();
alter table public.notification_settings
  add column if not exists updated_at timestamptz default now();

drop trigger if exists set_notification_settings_updated_at on public.notification_settings;
create trigger set_notification_settings_updated_at
before update on public.notification_settings
for each row execute function public.set_updated_at();

-- Constraints for status fields (idempotent)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'support_tickets_status_check'
  ) then
    alter table public.support_tickets
      add constraint support_tickets_status_check
      check (status in ('open','in_progress','closed'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'warranties_status_check'
  ) then
    alter table public.warranties
      add constraint warranties_status_check
      check (status in ('active','expired','pending'));
  end if;
end $$;

-- Storage policies (client photos + product images)
-- Client photos: only owners can read/write their own files.
drop policy if exists "client_photos_select_own" on storage.objects;
create policy "client_photos_select_own"
on storage.objects for select
using (bucket_id = 'client-photos' and auth.uid() = owner);

drop policy if exists "client_photos_insert_own" on storage.objects;
create policy "client_photos_insert_own"
on storage.objects for insert
with check (bucket_id = 'client-photos' and auth.uid() = owner);

drop policy if exists "client_photos_update_own" on storage.objects;
create policy "client_photos_update_own"
on storage.objects for update
using (bucket_id = 'client-photos' and auth.uid() = owner);

drop policy if exists "client_photos_delete_own" on storage.objects;
create policy "client_photos_delete_own"
on storage.objects for delete
using (bucket_id = 'client-photos' and auth.uid() = owner);

-- Product images: allow authenticated users to read/write.
drop policy if exists "product_images_select_auth" on storage.objects;
create policy "product_images_select_auth"
on storage.objects for select
using (bucket_id = 'product-images' and auth.role() = 'authenticated');

drop policy if exists "product_images_insert_auth" on storage.objects;
create policy "product_images_insert_auth"
on storage.objects for insert
with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

drop policy if exists "product_images_update_auth" on storage.objects;
create policy "product_images_update_auth"
on storage.objects for update
using (bucket_id = 'product-images' and auth.role() = 'authenticated');

drop policy if exists "product_images_delete_auth" on storage.objects;
create policy "product_images_delete_auth"
on storage.objects for delete
using (bucket_id = 'product-images' and auth.role() = 'authenticated');
