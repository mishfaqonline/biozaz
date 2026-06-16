import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getAdminUserByRole } from "../../../lib/adminAuth";

const getAuthToken = (request) => {
  const auth = request.headers.get("authorization") || "";
  return auth.replace("Bearer ", "");
};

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
  ip: request.headers.get("x-forwarded-for") || "unknown",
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
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(request) {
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

  const payload = {
    client_id: body?.clientId,
    product_name: String(body?.productName || "").trim(),
    serial_number: String(body?.serialNumber || "").trim() || null,
    purchase_date: body?.purchaseDate || null,
    warranty_start: body?.warrantyStart || null,
    warranty_end: body?.warrantyEnd || null,
    status: String(body?.status || "active").trim(),
    ticket_number: String(body?.ticketNumber || "").trim() || null,
    notes: String(body?.notes || "").trim() || null
  };

  if (!payload.client_id || !payload.product_name) {
    return NextResponse.json({ error: "Client and product name are required." }, { status: 400 });
  }

  const { data, error } = await supabase.from("warranties").insert(payload).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: client } = await supabase
    .from("clients")
    .select("id, email, name")
    .eq("id", payload.client_id)
    .single();
  if (client) {
    const settings = await getNotificationSettings(supabase, client.id);
    if (settings.in_app) {
      await supabase.from("notifications").insert({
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
