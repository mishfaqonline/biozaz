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

const getAdminUsers = async (supabase) => {
  const { data } = await supabase.from("clients").select("id, email").eq("role", "admin");
  return data || [];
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

  const query = supabase
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false });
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
  const user = await getUser(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = {
    client_id: user.id,
    ticket_number: `TKT-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    subject: String(body?.subject || "").trim(),
    priority: String(body?.priority || "normal").trim(),
    status: "open",
    message: String(body?.message || "").trim()
  };

  if (!payload.subject || !payload.message) {
    return NextResponse.json({ error: "Subject and message are required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .insert(payload)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const admins = await getAdminUsers(supabase);
  const notificationPayload = [];
  for (const admin of admins) {
    const settings = await getNotificationSettings(supabase, admin.id);
    if (!settings.in_app) continue;
    notificationPayload.push({
      user_id: admin.id,
      title: "New Support Ticket",
      message: `${payload.subject} · ${payload.ticket_number}`,
      link: "/admin",
      type: "info"
    });
  }
  if (notificationPayload.length) {
    await supabase.from("notifications").insert(notificationPayload);
  }

  return NextResponse.json({ data });
}

export async function PATCH(request) {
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

  const id = body?.id;
  const status = String(body?.status || "").trim();
  if (!id || !status) return NextResponse.json({ error: "Missing id or status." }, { status: 400 });

  const { data, error } = await supabase
    .from("support_tickets")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: client } = await supabase
    .from("clients")
    .select("id, email, name")
    .eq("id", data.client_id)
    .single();
  if (client) {
    const settings = await getNotificationSettings(supabase, client.id);
    if (settings.in_app) {
      await supabase.from("notifications").insert({
        user_id: client.id,
        title: "Ticket Update",
        message: `Ticket ${data.ticket_number} is now ${status}.`,
        link: "/client/support",
        type: "info"
      });
    }
  }
  await recordAudit(
    supabase,
    adminUser.id,
    "support_update",
    data.client_id,
    { ticket_number: data.ticket_number, status },
    request
  );
  return NextResponse.json({ data });
}
