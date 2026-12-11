import { NextResponse } from "next/server";
import { serverError } from "../../../lib/apiErrors";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getAdminUserByRole } from "../../../lib/adminAuth";
import { getRequestToken } from "../../../lib/supabase/ssr";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit";
import {
  insertNotificationSafely,
  isAllowedWarrantyStatus
} from "../../../lib/supportWarranty";

const getAuthToken = getRequestToken;

const getAdminUser = async (supabase, token) => getAdminUserByRole(supabase, token);

const getUser = async (supabase, token) => {
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
};

const getNotificationSettings = async (supabase, userId) => {
  if (!userId) return { in_app: true, email: false };
  const { data } = await supabase
    .from("notification_settings")
    .select("in_app, email")
    .eq("user_id", userId)
    .maybeSingle();
  return data || { in_app: true, email: false };
};

const getRequestMeta = (request) => ({
  ip: getClientIp(request),
  userAgent: request.headers.get("user-agent") || ""
});

const recordAudit = async (supabase, adminId, action, targetUserId, metadata, request) => {
  if (!adminId) return;
  const meta = getRequestMeta(request);
  await supabase.from("admin_audit_logs").insert({
    admin_id: adminId,
    action,
    target_user_id: targetUserId || null,
    metadata: metadata || {},
    ip_address: meta.ip,
    user_agent: meta.userAgent
  });
};

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "warranties:get", key: ip, max: 60 }))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }
  const token = getAuthToken(request);
  const adminUser = await getAdminUser(supabase, token);
  const user = adminUser || (await getUser(supabase, token));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const query = supabase.from("warranties").select("*").order("created_at", { ascending: false });
  const { data, error } = adminUser ? await query : await query.eq("client_id", user.id);
  if (error) return serverError(error, "warranties");
  return NextResponse.json({ data });
}

export async function POST(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "warranties:post", key: ip, max: 20, windowMs: 600_000 }))) {
    return NextResponse.json({ error: "Rate limit exceeded. Please try again later." }, { status: 429 });
  }
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }
  const token = getAuthToken(request);
  const adminUser = await getAdminUser(supabase, token);
  if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const clientId = String(body?.clientId || "").trim();
  const productName = String(body?.productName || "").trim();
  const serialNumber = String(body?.serialNumber || "").trim();
  const purchaseDate = String(body?.purchaseDate || "").trim();
  const warrantyStart = String(body?.warrantyStart || "").trim();
  const warrantyEnd = String(body?.warrantyEnd || "").trim();
  const status = String(body?.status || "active").trim().toLowerCase();
  const ticketNumber = String(body?.ticketNumber || "").trim();
  const notes = String(body?.notes || "").trim();
  const idOk = /^[A-Za-z0-9_-]{1,64}$/.test(clientId) || /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(clientId);
  const dateOk = (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v);

  if (!clientId || !idOk) {
    return NextResponse.json({ error: "Valid client id is required." }, { status: 400 });
  }
  if (productName.length < 2 || productName.length > 160) {
    return NextResponse.json({ error: "Product name must be between 2 and 160 characters." }, { status: 400 });
  }
  if (serialNumber.length > 120 || ticketNumber.length > 120 || notes.length > 2000) {
    return NextResponse.json({ error: "One or more fields exceed the maximum length." }, { status: 400 });
  }
  if (!dateOk(purchaseDate) || !dateOk(warrantyStart) || !dateOk(warrantyEnd)) {
    return NextResponse.json({ error: "Dates must use YYYY-MM-DD format." }, { status: 400 });
  }
  if (!isAllowedWarrantyStatus(status)) {
    return NextResponse.json({ error: "Invalid warranty status." }, { status: 400 });
  }

  const payload = {
    client_id: clientId,
    product_name: productName,
    serial_number: serialNumber || null,
    purchase_date: purchaseDate || null,
    warranty_start: warrantyStart || null,
    warranty_end: warrantyEnd || null,
    status,
    ticket_number: ticketNumber || null,
    notes: notes || null
  };

  const { data, error } = await supabase.from("warranties").insert(payload).select("*").single();
  if (error) return serverError(error, "warranties");

  const { data: client } = await supabase
    .from("clients")
    .select("id, email, name")
    .eq("id", payload.client_id)
    .single();
  if (client) {
    const settings = await getNotificationSettings(supabase, client.id);
    if (settings.in_app) {
      // The warranty is already stored. A failed in-app notification is logged
      // safely and must not turn the successful write into an error response.
      await insertNotificationSafely(supabase, {
        user_id: client.id,
        title: "New Warranty Added",
        message: `${payload.product_name} · Status: ${payload.status}`,
        link: "/client/warranty",
        type: "info"
      });
    }
  }
  await recordAudit(
    supabase,
    adminUser.id,
    "warranty_create",
    payload.client_id,
    { product_name: payload.product_name, status: payload.status },
    request
  );
  return NextResponse.json({ data });
}
