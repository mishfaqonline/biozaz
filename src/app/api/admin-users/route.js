import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getAdminUserByRole } from "../../../lib/adminAuth";

const getAdminUser = async (supabase, token) => getAdminUserByRole(supabase, token);

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 60;
const rateLimitStore = globalThis.__adminUserRateLimitStore || new Map();
globalThis.__adminUserRateLimitStore = rateLimitStore;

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

const getAuthToken = (request) => {
  const auth = request.headers.get("authorization") || "";
  return auth.replace("Bearer ", "");
};

const getRequestMeta = (request) => ({
  ip: request.headers.get("x-forwarded-for") || "unknown",
  userAgent: request.headers.get("user-agent") || ""
});

const recordAudit = async (supabase, adminId, action, targetUserId, metadata = {}, request) => {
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

export async function GET(request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(`admin-users:list:${ip}`)) {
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

  const { data: authData, error: authError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200
  });
  if (authError) return NextResponse.json({ error: authError.message }, { status: 500 });

  const { data: clientRows, error: clientsError } = await supabase.from("clients").select("*");
  if (clientsError) return NextResponse.json({ error: clientsError.message }, { status: 500 });

  const clientById = new Map((clientRows || []).map((c) => [c.id, c]));

  const users = (authData?.users || []).map((u) => {
    const profile = clientById.get(u.id);
    return {
      id: u.id,
      email: u.email,
      createdAt: u.created_at,
      lastSignInAt: u.last_sign_in_at,
      role: u.user_metadata?.role || "",
      name: profile?.name || u.user_metadata?.name || "",
      contact: profile?.contact || u.user_metadata?.contact || "",
      contactEmail: profile?.contact_email || u.user_metadata?.contactEmail || "",
      hospitalName: profile?.hospital_name || u.user_metadata?.hospitalName || "",
      address: profile?.address || u.user_metadata?.address || "",
      photoUrl: profile?.photo_url || u.user_metadata?.photoUrl || "",
      bannedUntil: u.banned_until || null
    };
  });

  return NextResponse.json({ data: users });
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(`admin-users:create:${ip}`)) {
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

  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  const name = String(body?.name || "").trim();
  const contact = String(body?.contact || "").trim();
  const contactEmail = String(body?.contactEmail || "").trim();
  const hospitalName = String(body?.hospitalName || "").trim();
  const address = String(body?.address || "").trim();
  const photoUrl = String(body?.photoUrl || "").trim();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }
  if (!name || !contact || !contactEmail || !hospitalName || !address) {
    return NextResponse.json(
      { error: "Name, contact, contact email, hospital name, and address are required." },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      role: "client"
    }
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const user = data?.user;
  if (!user) {
    return NextResponse.json({ error: "Failed to create user." }, { status: 500 });
  }

  const { error: clientError } = await supabase.from("clients").insert({
    id: user.id,
    email,
    name,
    contact,
    contact_email: contactEmail,
    hospital_name: hospitalName,
    address,
    role: "client",
    photo_url: photoUrl || null
  });
  if (clientError) {
    await supabase.auth.admin.deleteUser(user.id);
    return NextResponse.json({ error: clientError.message }, { status: 500 });
  }

  await recordAudit(
    supabase,
    adminUser.id,
    "user_create",
    user.id,
    {
      email,
      name,
      hospitalName
    },
    request
  );

  return NextResponse.json({ data: { id: user.id, email: user.email } });
}

export async function PATCH(request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(`admin-users:update:${ip}`)) {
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
  if (!id) return NextResponse.json({ error: "Missing user id." }, { status: 400 });

  const updates = {};
  if (body?.email) updates.email = String(body.email).trim().toLowerCase();
  if (body?.password) updates.password = String(body.password);

  updates.user_metadata = { role: "client" };

  if (typeof body?.suspended === "boolean") {
    updates.ban_duration = body.suspended ? "876000h" : "none";
  }

  const { data, error } = await supabase.auth.admin.updateUserById(id, updates);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const clientUpdates = {
    name: String(body?.name || "").trim(),
    contact: String(body?.contact || "").trim(),
    contact_email: String(body?.contactEmail || "").trim(),
    hospital_name: String(body?.hospitalName || "").trim(),
    address: String(body?.address || "").trim(),
    role: "client",
    photo_url: String(body?.photoUrl || "").trim() || null
  };
  if (updates.email) clientUpdates.email = updates.email;

  const { error: clientError } = await supabase.from("clients").update(clientUpdates).eq("id", id);
  if (clientError) return NextResponse.json({ error: clientError.message }, { status: 500 });

  await recordAudit(
    supabase,
    adminUser.id,
    "user_update",
    id,
    {
      email: updates.email,
      suspended: typeof body?.suspended === "boolean" ? body.suspended : undefined
    },
    request
  );

  return NextResponse.json({ data });
}

export async function DELETE(request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(`admin-users:delete:${ip}`)) {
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

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing user id." }, { status: 400 });

  const { error } = await supabase.auth.admin.deleteUser(id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase.from("clients").delete().eq("id", id);
  await recordAudit(supabase, adminUser.id, "user_delete", id, {}, request);

  return NextResponse.json({ success: true });
}
