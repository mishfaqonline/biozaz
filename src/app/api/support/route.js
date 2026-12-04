import { NextResponse } from "next/server";
import { serverError } from "../../../lib/apiErrors";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getAdminUserByRole } from "../../../lib/adminAuth";
import { getRequestToken } from "../../../lib/supabase/ssr";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit";

const getAuthToken = getRequestToken;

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
  ip: getClientIp(request),
  userAgent: request.headers.get("user-agent") || ""
});

const recordAudit = async (supabase, adminId, action, targetUserId, metadata, request) => {
  if (!adminId) return;
  const meta = getRequestMeta(request);
  await supabase.from("admin_audit_logs").insert({
    admin_id: adminId,
    action,
    target_user_id: targetUserId,
    metadata,
    ip_address: meta.ip,
    user_agent: meta.userAgent
  });
};

const createNotification = async (supabase, userId, payload) => {
  if (!userId) return;
  const settings = await getNotificationSettings(supabase, userId);
  if (!settings.in_app) return;
  await supabase.from("notifications").insert({
    user_id: userId,
    title: payload.title,
    body: payload.body,
    type: payload.type,
    metadata: payload.metadata || {}
  });
};

const ALLOWED_PRIORITIES = new Set(["normal", "urgent"]);
const ALLOWED_STATUSES = new Set(["open", "in_progress", "resolved"]);

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "support:list", key: ip, max: 60 }))) {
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

  const query = supabase
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false });
  const { data, error } = adminUser ? await query : await query.eq("client_id", user.id);
  if (error) return serverError(error, "support");
  return NextResponse.json({ data });
}

export async function POST(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "support:create", key: ip, max: 10, windowMs: 600_000 }))) {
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
  const user = await getUser(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const subject = String(body?.subject || "").trim();
  const message = String(body?.message || "").trim();
  const priorityRaw = String(body?.priority || "normal").trim().toLowerCase();
  const priority = ALLOWED_PRIORITIES.has(priorityRaw) ? priorityRaw : "normal";
  if (subject.length < 3 || subject.length > 160) {
    return NextResponse.json({ error: "Subject must be between 3 and 160 characters." }, { status: 400 });
  }
  if (message.length < 5 || message.length > 5000) {
    return NextResponse.json({ error: "Message must be between 5 and 5000 characters." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .insert({ client_id: user.id, subject, message, priority })
    .select("*")
    .single();
  if (error) return serverError(error, "support");

  const admins = await getAdminUsers(supabase);
  await Promise.all(
    admins.map((admin) =>
      createNotification(supabase, admin.id, {
        title: "New support ticket",
        body: subject,
        type: "support",
        metadata: { ticket_id: data?.id || null, client_id: user.id }
      })
    )
  );

  return NextResponse.json({ data });
}

export async function PATCH(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "support:update", key: ip, max: 60 }))) {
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
  if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const id = String(body?.id || "").trim();
  const status = String(body?.status || "").trim().toLowerCase();
  const notes = body?.notes === undefined || body?.notes === null ? null : String(body.notes).slice(0, 2000);
  if (!id) return NextResponse.json({ error: "Ticket id is required." }, { status: 400 });
  if (!ALLOWED_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const update = { status, updated_at: new Date().toISOString() };
  if (notes !== null) update.notes = notes;

  const { data, error } = await supabase
    .from("support_tickets")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) return serverError(error, "support");
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await recordAudit(
    supabase,
    adminUser.id,
    "support_update",
    data.client_id,
    { ticket_id: data.id, status },
    request
  );

  await createNotification(supabase, data.client_id, {
    title: "Support ticket updated",
    body: `Your ticket "${data.subject}" is now ${status}.`,
    type: "support",
    metadata: { ticket_id: data.id, status }
  });

  return NextResponse.json({ data });
}
