import { NextResponse } from "next/server";
import { getRequestToken } from "../../../../lib/supabase/ssr";

const decodeJwtPayload = (token) => {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(Buffer.from(padded, "base64").toString("utf8"));
  } catch {
    return null;
  }
};

export async function GET(request) {
  // Middleware strips any client-supplied internal header and only injects it
  // after resolving the server-side cookie session. Decode locally to avoid
  // extra Supabase Auth network calls (which can trigger rate limits).
  const token = getRequestToken(request);
  if (!token) return NextResponse.json({ user: null });

  const payload = decodeJwtPayload(token);
  const id = payload?.sub || null;
  const email = payload?.email || null;
  if (!id) return NextResponse.json({ user: null });

  return NextResponse.json({ user: { id, email } });
}
