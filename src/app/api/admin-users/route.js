import { NextResponse } from "next/server";
import { serverError } from "../../../lib/apiErrors";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getAdminUserByRole } from "../../../lib/adminAuth";
import { getRequestToken } from "../../../lib/supabase/ssr";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit";
import {
  buildAdminUserPatch,
  createSerialQueue,
  evaluateAdminUserDeletion,
  isValidAdminUserId,
  mapAdminUser,
  recordAuditSafely
} from "../../../lib/adminUsers";

const getAdminUser = async (supabase, token) => getAdminUserByRole(supabase, token);

const getAuthToken = getRequestToken;

// Checks and deletes are serialized inside this process so two requests cannot
// both pass the last-admin check at the same time. Cross-instance races still
// require a database-level guard, which this task explicitly does not add.
const runAdminDelete = createSerialQueue();

const getRequestMeta = (request) => ({
  ip: getClientIp(request),
  userAgent: request.headers.get("user-agent") || ""
});

const recordAudit = async (
  supabase,
  adminId,
  action,
  targetUserId,
  metadata = {},
  request
) => {
  if (!adminId) return false;
  const meta = getRequestMeta(request);
  return recordAuditSafely(supabase, {
    admin_id: adminId,
    action,
    target_user_id: targetUserId,
    metadata,
    ip_address: meta.ip,
    user_agent: meta.userAgent
  });
};

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "admin-users:list", key: ip, max: 60 }))) {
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
  if (authError) return serverError(authError, "admin-users:listUsers");

  const { data: clientRows, error: clientsError } = await supabase.from("clients").select("*");
  if (clientsError) return serverError(clientsError, "admin-users:clients");

  const clientById = new Map((clientRows || []).map((c) => [c.id, c]));
  const users = (authData?.users || []).map((u) =>
    mapAdminUser(u, clientById.get(u.id) || null)
  );

  return NextResponse.json({ data: users });
}

export async function POST(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "admin-users:create", key: ip, max: 60 }))) {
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
    return serverError(error, "admin-users");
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
    return serverError(clientError, "admin-users:createProfile");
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
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "admin-users:update", key: ip, max: 60 }))) {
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

  const patch = buildAdminUserPatch(body);
  if (patch.error) {
    return NextResponse.json({ error: patch.error }, { status: 400 });
  }

  const { id, authUpdates, profileUpdates, fields } = patch;

  const { data: targetData, error: targetError } = await supabase.auth.admin.getUserById(id);
  if (targetError || !targetData?.user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const hasProfileUpdates = Object.keys(profileUpdates).length > 0;
  if (hasProfileUpdates) {
    const { data: profile, error: profileError } = await supabase
      .from("clients")
      .select("id")
      .eq("id", id)
      .maybeSingle();
    if (profileError) return serverError(profileError, "admin-users:profileLookup");
    if (!profile) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 });
    }
  }

  let authData = null;
  if (Object.keys(authUpdates).length > 0) {
    const { data, error } = await supabase.auth.admin.updateUserById(id, authUpdates);
    if (error) return serverError(error, "admin-users");
    authData = data;
  }

  if (hasProfileUpdates) {
    // If this fails after the auth update succeeded, the request is partially
    // applied. We report a generic failure rather than pretending to roll back.
    const { error } = await supabase.from("clients").update(profileUpdates).eq("id", id);
    if (error) return serverError(error, "admin-users:updateProfile");
  }

  await recordAudit(
    supabase,
    adminUser.id,
    "user_update",
    id,
    {
      fields,
      email: authUpdates.email,
      suspended: typeof body?.suspended === "boolean" ? body.suspended : undefined
    },
    request
  );

  return NextResponse.json({ data: authData || { id } });
}

export async function DELETE(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "admin-users:delete", key: ip, max: 60 }))) {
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
  const id = String(searchParams.get("id") || "").trim();
  if (!isValidAdminUserId(id)) {
    return NextResponse.json({ error: "Valid user id is required." }, { status: 400 });
  }
  if (id === adminUser.id) {
    return NextResponse.json(
      { error: "You cannot delete your own account." },
      { status: 403 }
    );
  }

  const { data: targetData, error: targetError } = await supabase.auth.admin.getUserById(id);
  if (targetError || !targetData?.user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  return runAdminDelete(async () => {
    const { data: profile, error: profileError } = await supabase
      .from("clients")
      .select("role")
      .eq("id", id)
      .maybeSingle();
    if (profileError) return serverError(profileError, "admin-users:deleteProfileLookup");

    const targetRole = profile?.role || "";
    let adminCount = 0;

    if (targetRole === "admin") {
      const { count, error: countError } = await supabase
        .from("clients")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin");
      if (countError) return serverError(countError, "admin-users:adminCount");
      adminCount = count || 0;
    }

    const decision = evaluateAdminUserDeletion({
      actorId: adminUser.id,
      targetId: id,
      targetRole,
      adminCount
    });
    if (!decision.ok) {
      return NextResponse.json({ error: decision.error }, { status: decision.status });
    }

    const { error } = await supabase.auth.admin.deleteUser(id);
    if (error) return serverError(error, "admin-users");

    // auth.users normally cascades to clients. Keep the explicit delete for
    // deployments where that relationship differs, but never report a failure
    // after the auth account is already gone.
    const { error: clientDeleteError } = await supabase.from("clients").delete().eq("id", id);
    if (clientDeleteError) {
      console.error("[admin-users:deleteProfile]", clientDeleteError.code || "unknown");
    }

    await recordAudit(supabase, adminUser.id, "user_delete", id, {}, request);

    return NextResponse.json({ success: true });
  });
}
