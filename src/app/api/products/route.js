import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { generateSEO } from "../../../lib/generateSEO";
import { fromDbProduct, toDbProduct } from "../../../utils/productMap";
import { getAdminUserByRole } from "../../../lib/adminAuth";
import {
  PUBLIC_PRODUCT_COLUMNS,
  withPublicProductFieldsList
} from "../../../lib/productFields";
import { getRequestToken } from "../../../lib/supabase/ssr";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit";

const getAdminUser = async (supabase, token) => getAdminUserByRole(supabase, token);

const getRequestMeta = (request) => ({
  ip: getClientIp(request),
  userAgent: request.headers.get("user-agent") || ""
});

const recordAudit = async (supabase, adminId, action, metadata, request) => {
  if (!adminId) return;
  const meta = getRequestMeta(request);
  await supabase.from("admin_audit_logs").insert({
    admin_id: adminId,
    action,
    metadata: metadata || {},
    ip_address: meta.ip,
    user_agent: meta.userAgent
  });
};

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "products:get", key: ip, max: 120 }))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }
  const token = getRequestToken(request);
  const adminUser = await getAdminUser(supabase, token);
  const columns = adminUser ? "*" : PUBLIC_PRODUCT_COLUMNS;

  const { data, error } = await supabase
    .from("products")
    .select(columns)
    .order("id", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!adminUser) {
    return NextResponse.json({ data: withPublicProductFieldsList((data || []).map(fromDbProduct)) });
  }
  return NextResponse.json({ data: (data || []).map(fromDbProduct) });
}

export async function POST(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "products:write", key: ip, max: 120 }))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }
  const token = getRequestToken(request);
  const adminUser = await getAdminUser(supabase, token);
  if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const dbProduct = toDbProduct(body);
  const seo = generateSEO(dbProduct);
  const payload = { ...dbProduct, ...seo };

  const { data, error } = await supabase.from("products").insert(payload).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordAudit(supabase, adminUser.id, "product_create", { id: data.id }, request);
  return NextResponse.json({ data: fromDbProduct(data) });
}

export async function PUT(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "products:write", key: ip, max: 120 }))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }
  const token = getRequestToken(request);
  const adminUser = await getAdminUser(supabase, token);
  if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { id, ...rest } = body || {};
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const dbProduct = toDbProduct(rest);
  const seo = generateSEO({ ...dbProduct, id });
  const updates = { ...dbProduct, ...seo };

  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordAudit(supabase, adminUser.id, "product_update", { id }, request);
  return NextResponse.json({ data: fromDbProduct(data) });
}

export async function DELETE(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "products:write", key: ip, max: 120 }))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }
  const token = getRequestToken(request);
  const adminUser = await getAdminUser(supabase, token);
  if (!adminUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await recordAudit(supabase, adminUser.id, "product_delete", { id }, request);
  return NextResponse.json({ success: true });
}
