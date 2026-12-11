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

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "feedback:list", key: ip, max: 60 }))) {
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

  const query = supabase.from("feedback").select("*").order("created_at", { ascending: false });
  const { data, error } = adminUser ? await query : await query.eq("client_id", user.id);
  if (error) return serverError(error, "feedback");
  if (!adminUser) return NextResponse.json({ data });

  const { data: clients, error: cErr } = await supabase
    .from("clients")
    .select("id, name, hospital_name");
  if (cErr) return NextResponse.json({ data });

  const clientMap = new Map((clients || []).map((c) => [c.id, c]));
  const enriched = (data || []).map((f) => ({
    ...f,
    client_name: clientMap.get(f.client_id)?.name || "",
    hospital_name: clientMap.get(f.client_id)?.hospital_name || ""
  }));
  return NextResponse.json({ data: enriched });
}

export async function POST(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "feedback:create", key: ip, max: 10, windowMs: 600_000 }))) {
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

  const rating = Number(body?.rating);
  const message = String(body?.message || "").trim().slice(0, 2000);
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be between 1 and 5." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("feedback")
    .insert({ client_id: user.id, rating, message })
    .select("*")
    .single();
  if (error) return serverError(error, "feedback");
  return NextResponse.json({ data });
}
