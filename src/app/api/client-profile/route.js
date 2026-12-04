import { NextResponse } from "next/server";
import { serverError } from "../../../lib/apiErrors";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getRequestToken } from "../../../lib/supabase/ssr";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit";

const getAuthToken = getRequestToken;

const getUserFromToken = async (supabase, token) => {
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
};

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "client-profile:get", key: ip, max: 60 }))) {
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
  const user = await getUserFromToken(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) return serverError(error, "client-profile");
  return NextResponse.json({ data: data || null });
}

export async function PATCH(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "client-profile:patch", key: ip, max: 20, windowMs: 600_000 }))) {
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
  const user = await getUserFromToken(supabase, token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const name = String(body?.name || "").trim();
  const contact = String(body?.contact || "").trim();
  const contactEmail = String(body?.contactEmail || "").trim().toLowerCase();
  const hospitalName = String(body?.hospitalName || "").trim();
  const address = String(body?.address || "").trim();
  const photoUrl = String(body?.photoUrl || "").trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail);
  const phoneOk = /^[0-9+()\-\s]{7,40}$/.test(contact);
  if (name.length < 2 || name.length > 120) return NextResponse.json({ error: "Name must be between 2 and 120 characters." }, { status: 400 });
  if (!phoneOk) return NextResponse.json({ error: "Enter a valid contact number." }, { status: 400 });
  if (!emailOk || contactEmail.length > 254) return NextResponse.json({ error: "Enter a valid contact email." }, { status: 400 });
  if (hospitalName.length < 2 || hospitalName.length > 160) return NextResponse.json({ error: "Hospital name must be between 2 and 160 characters." }, { status: 400 });
  if (address.length < 5 || address.length > 300) return NextResponse.json({ error: "Address must be between 5 and 300 characters." }, { status: 400 });
  if (photoUrl && photoUrl.length > 500) return NextResponse.json({ error: "Photo URL is too long." }, { status: 400 });
  if (photoUrl && !/^https?:\/\//i.test(photoUrl)) return NextResponse.json({ error: "Photo URL must be a valid URL." }, { status: 400 });

  const updates = {
    name,
    contact,
    contact_email: contactEmail,
    hospital_name: hospitalName,
    address,
    photo_url: photoUrl || null
  };

  const { data, error } = await supabase
    .from("clients")
    .upsert({ id: user.id, ...updates }, { onConflict: "id" })
    .select("*")
    .single();

  if (error) return serverError(error, "client-profile");
  return NextResponse.json({ data });
}
