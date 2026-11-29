# Enquiry workflow

## Status

The contact, quotation and demo forms submit to `POST /api/enquiries`. The API validates input on the server, applies a rate limit, and stores confirmed submissions in Supabase.

**Email delivery is not implemented.** No email credentials were supplied or invented, and `nodemailer` is not installed. The system never claims that an email was sent.

## Storage

Confirmed storage uses a new `public.enquiries` table. The additive-only migration is in `docs/migrations/2026-11-28-add-enquiries.sql`. The owner approved and executed it in the Supabase SQL Editor on 2026-11-29. Read-only verification confirmed the table exists, the service role can read it, and the anonymous key is denied (401). The table was empty after verification; all six test rows were removed.

If the table is ever absent, the API fails closed with HTTP 503 and the form shows: “Enquiry storage is not configured yet. Please use WhatsApp or phone.” It does not show a false success message.

## Optional notification

Set `ENQUIRY_WEBHOOK_URL` to an HTTPS endpoint (for example a Slack/Zapier webhook) if you want a notification after the enquiry is stored. This is optional and is reported honestly:

- `webhook_delivered` — the configured endpoint accepted the notification.
- `webhook_failed` — storage succeeded, but notification delivery failed.
- `not_configured` — no webhook was set; the enquiry is still stored.

Never commit webhook URLs or credentials. Add them to the deployment environment only.

## Admin review

`GET /api/enquiries` is protected by the existing admin role check and returns the latest 100 enquiries. An admin inbox panel can now be added without weakening existing admin authorization or audit logging. Unauthenticated requests return 401.

## Validation and abuse controls

- Server-side validation: name, email, phone, organization, product reference and message length/format.
- Hidden honeypot field: bot submissions are rejected.
- Shared rate limit: 5 submissions per validated client IP per 10 minutes, backed by Upstash Redis when configured and by a process-local fallback otherwise. See `docs/SECURITY.md`.
- WhatsApp fallback link is generated from the submitted values when storage fails; opening it is not presented as a stored submission.

## Routes

- `/contact` — general enquiry
- `/quote` — quotation request, accepts `?product=<id>` to attach a product reference
- `/demo` — demo request
