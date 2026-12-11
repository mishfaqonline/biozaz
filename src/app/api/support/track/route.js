import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/server";
import {
  checkRateLimit,
  getClientIp,
  recordRateLimitFailure
} from "../../../../lib/rateLimit";
import { escapeLikePattern } from "../../../../lib/supportWarranty";

const FAIL_WINDOW_MS = 600_000;
const FAIL_MAX = 10;

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "support-track", key: ip, max: 30 }))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  if (
    !(await checkRateLimit({
      store: "support-track:fail",
      key: ip,
      max: FAIL_MAX,
      windowMs: FAIL_WINDOW_MS,
      increment: false
    }))
  ) {
    return NextResponse.json({ error: "Too many failed attempts. Try again later." }, { status: 429 });
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const ticketRaw = String(searchParams.get("ticket") || "").trim();
  const emailRaw = String(searchParams.get("email") || "").trim().toLowerCase();
  const ticket = ticketRaw.toUpperCase();
  if (!ticket) return NextResponse.json({ error: "Missing ticket number." }, { status: 400 });
  if (!emailRaw) return NextResponse.json({ error: "Missing email." }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(emailRaw)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }
  if (ticket.length < 8 || ticket.length > 40) {
    return NextResponse.json({ error: "Invalid ticket number." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .select("ticket_number, subject, status, priority, created_at, client_id")
    .ilike("ticket_number", escapeLikePattern(ticket))
    .maybeSingle();

  if (error || !data) {
    await recordRateLimitFailure({
      store: "support-track:fail",
      key: ip,
      windowMs: FAIL_WINDOW_MS
    });
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const { data: client } = await supabase
    .from("clients")
    .select("email, contact_email")
    .eq("id", data.client_id)
    .single();

  const allowedEmails = [client?.email, client?.contact_email]
    .filter(Boolean)
    .map((value) => value.toLowerCase());
  if (!allowedEmails.includes(emailRaw)) {
    await recordRateLimitFailure({
      store: "support-track:fail",
      key: ip,
      windowMs: FAIL_WINDOW_MS
    });
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      ticket_number: data.ticket_number,
      subject: data.subject,
      status: data.status,
      priority: data.priority,
      created_at: data.created_at
    }
  });
}
