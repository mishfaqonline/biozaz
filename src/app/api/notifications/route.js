import { NextResponse } from "next/server";
import { serverError } from "../../../lib/apiErrors";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getRequestToken } from "../../../lib/supabase/ssr";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit";

const getAuthToken = getRequestToken;

const getUser = async (supabase, token) => {
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
};

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "notifications:get", key: ip, max: 60 }))) {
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
  const user = await getUser(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const limit = Math.min(Number(searchParams.get("limit") || 10), 50);

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return serverError(error, "notifications");

  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  return NextResponse.json({ data, unreadCount: count || 0 });
}

export async function PATCH(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "notifications:patch", key: ip, max: 60 }))) {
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
  const user = await getUser(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body?.markAll) {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id);
    if (error) return serverError(error, "notifications");
    return NextResponse.json({ success: true });
  }

  const id = body?.id;
  if (!id) return NextResponse.json({ error: "Missing notification id." }, { status: 400 });

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return serverError(error, "notifications");
  return NextResponse.json({ success: true });
}

export async function DELETE(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "notifications:delete", key: ip, max: 30 }))) {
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
  const user = await getUser(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const clearRead = searchParams.get("read") === "true";
  if (!clearRead) {
    return NextResponse.json({ error: "Missing delete criteria." }, { status: 400 });
  }

  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("user_id", user.id)
    .eq("is_read", true);
  if (error) return serverError(error, "notifications");
  return NextResponse.json({ success: true });
}
