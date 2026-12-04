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
  if (!(await checkRateLimit({ store: "notif-settings:get", key: ip, max: 60 }))) {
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

  const { data, error } = await supabase
    .from("notification_settings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) return serverError(error, "notification-settings");

  return NextResponse.json({
    data: data || { user_id: user.id, in_app: true, email: false }
  });
}

export async function PATCH(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "notif-settings:patch", key: ip, max: 30 }))) {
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

  const payload = {
    user_id: user.id,
    in_app: typeof body?.in_app === "boolean" ? body.in_app : true,
    email: typeof body?.email === "boolean" ? body.email : false
  };

  const { data, error } = await supabase
    .from("notification_settings")
    .upsert(payload, { onConflict: "user_id" })
    .select("*")
    .single();
  if (error) return serverError(error, "notification-settings");
  return NextResponse.json({ data });
}
