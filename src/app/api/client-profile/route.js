import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";

const getAuthToken = (request) => {
  const auth = request.headers.get("authorization") || "";
  return auth.replace("Bearer ", "");
};

const getUserFromToken = async (supabase, token) => {
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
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
  const user = await getUserFromToken(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data || null });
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
  const user = await getUserFromToken(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const updates = {
    name: String(body?.name || "").trim(),
    contact: String(body?.contact || "").trim(),
    contact_email: String(body?.contactEmail || "").trim(),
    hospital_name: String(body?.hospitalName || "").trim(),
    address: String(body?.address || "").trim(),
    photo_url: String(body?.photoUrl || "").trim() || null
  };

  const { data, error } = await supabase
    .from("clients")
    .upsert({ id: user.id, ...updates }, { onConflict: "id" })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
