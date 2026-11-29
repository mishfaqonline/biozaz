import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../lib/supabase/server";
import { getRequestToken } from "../../../lib/supabase/ssr";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_BUCKETS = new Set(["product-images", "client-photos"]);
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const CONTENT_TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp"
};

/** Derive the file type from content, never from the client-supplied MIME type. */
const detectExtension = (buffer) => {
  const bytes = new Uint8Array(buffer);
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpg";
  }
  if (PNG_SIGNATURE.every((value, index) => bytes[index] === value)) return "png";
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "webp";
  }
  return null;
};

const buildObjectPath = ({ bucket, scope, userId, extension }) => {
  const unique = globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  if (bucket === "product-images") return `products/${unique}.${extension}`;
  if (scope === "admin") return `clients/admin/${unique}.${extension}`;
  return `clients/${userId}/${unique}.${extension}`;
};

const isAdmin = async (supabase, userId) => {
  const { data } = await supabase
    .from("clients")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  return data?.role === "admin";
};

/**
 * Server-authoritative image uploads. The browser never receives a Supabase
 * access or refresh token; authorization, content inspection and object-path
 * scoping all happen here with the service-role client.
 */
export async function POST(request) {
  if (!(await checkRateLimit({ store: "uploads", key: getClientIp(request), max: 30 }))) {
    return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Upload storage is not configured." }, { status: 503 });
  }

  const token = getRequestToken(request);
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = form.get("file");
  const bucket = String(form.get("bucket") || "");
  const scope = String(form.get("scope") || "self");

  if (!ALLOWED_BUCKETS.has(bucket)) {
    return NextResponse.json({ error: "Invalid upload destination." }, { status: 400 });
  }
  if (bucket === "product-images" && !(await isAdmin(supabase, authData.user.id))) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  if (bucket === "client-photos" && scope === "admin" && !(await isAdmin(supabase, authData.user.id))) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }
  if (bucket === "client-photos" && !["self", "admin"].includes(scope)) {
    return NextResponse.json({ error: "Invalid upload scope." }, { status: 400 });
  }

  if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (typeof file.size !== "number" || file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Images must be between 1 byte and 5 MB." }, { status: 400 });
  }

  const buffer = await file.arrayBuffer();
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Images must be 5 MB or smaller." }, { status: 400 });
  }
  const extension = detectExtension(buffer);
  if (!extension) {
    return NextResponse.json({ error: "Only JPG, PNG and WebP images are supported." }, { status: 400 });
  }

  const path = buildObjectPath({
    bucket,
    scope,
    userId: authData.user.id,
    extension
  });

  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType: CONTENT_TYPES[extension],
    cacheControl: "3600",
    upsert: false
  });
  if (error) {
    return NextResponse.json({ error: "The upload could not be completed." }, { status: 500 });
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl, path }, { status: 201 });
}
