import { NextResponse } from "next/server";
import { serverError } from "../../../lib/apiErrors";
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

const parseJsonBody = async (request) => {
  try {
    return { body: await request.json() };
  } catch {
    return { error: NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }) };
  }
};

const isPlainObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const normalizePrice = (value) => (value === "" ? null : value);

const omitUndefined = (value) =>
  Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined));

const validateProduct = (product) => {
  const name = typeof product.name === "string" ? product.name.trim() : "";
  if (!name) return "Product name is required.";
  if (name.length > 200) return "Product name must be 200 characters or fewer.";

  const category = typeof product.category === "string" ? product.category.trim() : "";
  if (!category) return "Product category is required.";
  if (category.length > 120) return "Product category must be 120 characters or fewer.";

  if (product.slug) {
    const slug = String(product.slug).trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return "Slug must contain only lowercase letters, numbers and single hyphens.";
    }
    if (slug.length > 120) return "Slug must be 120 characters or fewer.";
  }

  const arrayFields = [
    ["images", "Images"],
    ["image_alts", "Image alt text"],
    ["short_specs", "Short specifications"],
    ["features", "Features"],
    ["keywords", "Keywords"]
  ];
  for (const [field, label] of arrayFields) {
    if (!Array.isArray(product[field])) return `${label} must be an array.`;
  }

  if (!isPlainObject(product.specs)) return "Specs must be a JSON object.";

  const stringFields = [
    ["meta_title", 200],
    ["meta_description", 1000],
    ["full_details", 20000]
  ];
  for (const [field, maxLength] of stringFields) {
    if (product[field] === undefined || product[field] === null) continue;
    if (typeof product[field] !== "string") return `${field} must be a string.`;
    if (product[field].length > maxLength) {
      return `${field} must be ${maxLength} characters or fewer.`;
    }
  }

  if (
    product.client_price !== undefined &&
    product.client_price !== null &&
    !Number.isFinite(Number(product.client_price))
  ) {
    return "Client price must be a number.";
  }

  return null;
};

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
    return serverError(error, "products");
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

  const parsed = await parseJsonBody(request);
  if (parsed.error) return parsed.error;

  const dbProduct = toDbProduct(parsed.body);
  if (!dbProduct.id) delete dbProduct.id;
  if (!dbProduct.slug) delete dbProduct.slug;
  dbProduct.client_price = normalizePrice(dbProduct.client_price);

  const validationError = validateProduct(dbProduct);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const seo = generateSEO(dbProduct, { includeSlug: !dbProduct.slug });
  const payload = omitUndefined({ ...dbProduct, ...seo });

  const { data, error } = await supabase.from("products").insert(payload).select("*").single();
  if (error) return serverError(error, "products");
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

  const parsed = await parseJsonBody(request);
  if (parsed.error) return parsed.error;

  const { id, ...rest } = parsed.body || {};
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  if (!/^\d+$/.test(String(id))) {
    return NextResponse.json({ error: "Product id must be a positive integer." }, { status: 400 });
  }

  const dbProduct = toDbProduct(rest);
  // An ordinary update must not overwrite the stored slug or private price.
  // Only an explicit, valid value in the request changes them.
  if (!dbProduct.slug) delete dbProduct.slug;
  delete dbProduct.id;
  if ("clientPrice" in rest || "client_price" in rest) {
    dbProduct.client_price = normalizePrice(dbProduct.client_price);
  } else {
    delete dbProduct.client_price;
  }

  const validationError = validateProduct(dbProduct);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const seo = generateSEO(dbProduct, { includeSlug: false });
  const updates = omitUndefined({ ...dbProduct, ...seo });

  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();
  if (error) return serverError(error, "products");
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
  if (error) return serverError(error, "products");
  await recordAudit(supabase, adminUser.id, "product_delete", { id }, request);
  return NextResponse.json({ success: true });
}
