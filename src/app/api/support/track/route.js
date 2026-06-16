import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/server";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;
const FAIL_WINDOW_MS = 600_000;
const FAIL_MAX = 10;
const rateLimitStore = globalThis.__supportTrackRateLimitStore || new Map();
const failStore = globalThis.__supportTrackFailStore || new Map();
globalThis.__supportTrackRateLimitStore = rateLimitStore;
globalThis.__supportTrackFailStore = failStore;

const checkRateLimit = (key) => {
  const now = Date.now();
  const entry = rateLimitStore.get(key) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }
  entry.count += 1;
  rateLimitStore.set(key, entry);
  return entry.count <= RATE_LIMIT_MAX;
};

const checkFailLimit = (key) => {
  const now = Date.now();
  const entry = failStore.get(key) || { count: 0, resetAt: now + FAIL_WINDOW_MS };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + FAIL_WINDOW_MS;
  }
  return entry.count <= FAIL_MAX;
};

const recordFail = (key) => {
  const now = Date.now();
  const entry = failStore.get(key) || { count: 0, resetAt: now + FAIL_WINDOW_MS };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + FAIL_WINDOW_MS;
  }
  entry.count += 1;
  failStore.set(key, entry);
};

export async function GET(request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(`support-track:${ip}`)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  if (!checkFailLimit(`support-track:fail:${ip}`)) {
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
    .ilike("ticket_number", ticket)
    .maybeSingle();

  if (error || !data) {
    recordFail(`support-track:fail:${ip}`);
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
    recordFail(`support-track:fail:${ip}`);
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
