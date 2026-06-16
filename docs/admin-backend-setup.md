# Backend Setup (Supabase)

Run the SQL in `docs/supabase_setup.sql` inside your Supabase SQL editor.

This creates:
- `clients` profile table (linked to `auth.users`)
- `admin_audit_logs` table for admin actions
- RLS policies for client self‑service profile access

Required env vars:
- `SUPABASE_SERVICE_ROLE_KEY` (server)
- `ADMIN_EMAILS` (server)
- `NEXT_PUBLIC_ADMIN_EMAILS` (client)

Optional:
- Create a public storage bucket named `client-photos` for client pictures.
