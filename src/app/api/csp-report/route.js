import { NextResponse } from "next/server";

const hits = new Map(); // ip -> {count, ts}
const MAX_ENTRIES = 200;

function rateLimit(ip) {
  const now = Date.now();
  const windowMs = 60_000;
  const max = 30;
  const entry = hits.get(ip) || { count: 0, ts: now };
  if (now - entry.ts > windowMs) { entry.count = 0; entry.ts = now; }
  entry.count += 1;
  hits.set(ip, entry);
  if (hits.size > MAX_ENTRIES) {
    for (const [k, v] of hits) { if (now - v.ts > windowMs) hits.delete(k); }
    if (hits.size > MAX_ENTRIES) hits.clear();
  }
  return entry.count <= max;
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(ip)) return NextResponse.json({ ok: false }, { status: 429 });

  try {
    const body = await request.json();
    const report = body?.["csp-report"] || body;
    // Log only safe fields; no cookies, no full URLs with tokens, no PII.
    const safe = {
      ts: new Date().toISOString(),
      blocked: String(report?.["blocked-uri"] || "").slice(0, 200),
      violated: String(report?.["violated-directive"] || "").slice(0, 120),
      document: String(report?.["document-uri"] || "").slice(0, 120),
      disposition: String(report?.disposition || "").slice(0, 40)
    };
    console.warn("[csp-report]", JSON.stringify(safe));
  } catch {
    // ignore malformed reports
  }

  return new NextResponse(null, { status: 204 });
}
