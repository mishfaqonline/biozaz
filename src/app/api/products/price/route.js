import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/server";
import { checkRateLimit, getClientIp } from "../../../../lib/rateLimit";
import { getRequestToken } from "../../../../lib/supabase/ssr";

/**
 * Protected client-price endpoint.
 * Public product reads never include pricing; authenticated users must request
 * it here so the authorization decision is made on the server.
 */
export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "product-price", key: ip, max: 30 }))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server is not configured for authenticated pricing." },
      { status: 500 }
    );
  }

  const token = getRequestToken(request);
  if (!token) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("clients")
    .select("id")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (profileError || !profile) {
    return NextResponse.json({ error: "Account is not authorized for client pricing." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = String(searchParams.get("id") || "").trim();
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ error: "Invalid product identifier." }, { status: 400 });
  }

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id,client_price")
    .eq("id", id)
    .maybeSingle();
  if (productError) {
    return NextResponse.json({ error: "Unable to load pricing." }, { status: 500 });
  }
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({
    data: { id: product.id, price: product.client_price ?? null }
  });
}
