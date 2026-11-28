import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getAdminUserByRole } from "../../../lib/adminAuth";
import { checkRateLimit } from "../../../lib/rateLimit";
import { validateEnquiry } from "../../../lib/enquiries";

const getClientIp = (request) =>
  (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim() || "unknown";

const isMissingTableError = (error = {}) => {
  const text = `${error.message || ""} ${error.details || ""} ${error.hint || ""}`;
  return (
    ["42P01", "PGRST205"].includes(error.code) ||
    /could not find the table|relation\s+["']?public\.enquiries["']?\s+does not exist/i.test(text)
  );
};

const notifyWebhook = async (enquiry) => {
  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL;
  if (!webhookUrl || !/^https:\/\//i.test(webhookUrl)) return "not_configured";

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(enquiry),
      signal: AbortSignal.timeout(5000)
    });
    return response.ok ? "webhook_delivered" : "webhook_failed";
  } catch {
    return "webhook_failed";
  }
};

export async function POST(request) {
  const ip = getClientIp(request);
  if (!checkRateLimit({ store: "enquiries", key: ip, max: 5, windowMs: 600_000 })) {
    return NextResponse.json(
      { error: "Too many enquiries. Please wait a few minutes or use WhatsApp." },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const validation = validateEnquiry(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", errors: validation.errors },
      { status: 400 }
    );
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Enquiry storage is unavailable. Please use WhatsApp or phone." },
      { status: 500 }
    );
  }

  const { data, error } = await supabase
    .from("enquiries")
    .insert({
      ...validation.value,
      status: "new",
      source: "website"
    })
    .select("id, created_at")
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      return NextResponse.json(
        {
          error: "Enquiry storage is not configured yet. Please use WhatsApp or phone.",
          code: "storage_not_configured",
          fallback: true
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "We could not save your enquiry. Please try again or use WhatsApp." },
      { status: 500 }
    );
  }

  const notification = await notifyWebhook({
    reference: `BZ-${String(data.id).padStart(6, "0")}`,
    type: validation.value.type,
    name: validation.value.name,
    email: validation.value.email,
    phone: validation.value.phone,
    organization: validation.value.organization,
    product_id: validation.value.product_id,
    message: validation.value.message,
    created_at: data.created_at
  });

  return NextResponse.json(
    {
      success: true,
      reference: `BZ-${String(data.id).padStart(6, "0")}`,
      delivery: "stored",
      notification
    },
    { status: 201 }
  );
}

export async function GET(request) {
  const ip = getClientIp(request);
  if (!checkRateLimit({ store: "enquiries:admin", key: ip, max: 60 })) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }

  const token = (request.headers.get("authorization") || "").replace("Bearer ", "");
  const adminUser = await getAdminUserByRole(supabase, token);
  if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    if (isMissingTableError(error)) {
      return NextResponse.json(
        { error: "Enquiry storage is not configured yet.", code: "storage_not_configured" },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data || [] });
}
