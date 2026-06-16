# Biozaz Web App

Biozaz is a Next.js app with public marketing pages plus admin and client portals backed by Supabase.

## Local Dev

```bash
npm install
npm run dev
```

## Environment Variables

Set these in `.env.local` (see `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `CRON_SECRET` (used for warranty reminder endpoint)

## Deployment Checklist

1. Run `docs/supabase_setup.sql` in your Supabase SQL editor.
2. Ensure storage buckets exist:
   - `product-images`
   - `client-photos`
3. Set the environment variables listed above.
4. Set admin users by updating their `clients.role` to `admin` in Supabase.
5. (Optional) Set up a cron job to call `/api/notifications/warranty-reminders` with `CRON_SECRET`.
