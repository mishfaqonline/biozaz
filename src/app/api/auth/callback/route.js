import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "../../../../lib/rateLimit";
import {
  applyPendingCookies,
  createCookieTarget,
  createServerSupabase
} from "../../../../lib/supabase/ssr";

const allowedRate = async (request) =>
  checkRateLimit({
    store: "auth:callback",
    key: getClientIp(request),
    max: 10,
    windowMs: 600_000
  });

const exchange = async (request, cookieTarget, body) => {
  const supabase = createServerSupabase({
    request,
    response: cookieTarget.response
  });
  if (!supabase) return { error: "Authentication is not configured." };

  if (body.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(body.code);
    if (error) console.error("[auth:callback:exchange]", error.message || error);
    return error ? { error: "Invalid or expired recovery link." } : { ok: true };
  }

  if (body.access_token && body.refresh_token) {
    const { error } = await supabase.auth.setSession({
      access_token: body.access_token,
      refresh_token: body.refresh_token
    });
    if (error) console.error("[auth:callback:setSession]", error.message || error);
    return error ? { error: "Invalid or expired recovery link." } : { ok: true };
  }

  return { error: "A valid recovery link is required." };
};

export async function GET(request) {
  if (!(await allowedRate(request))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const code = new URL(request.url).searchParams.get("code");
  const cookieTarget = createCookieTarget();
  const result = await exchange(request, cookieTarget, { code });

  const target = new URL("/client/reset", request.url);
  target.searchParams.set(result.ok ? "recovered" : "error", result.ok ? "1" : "invalid_link");
  return applyPendingCookies(cookieTarget.cookies, NextResponse.redirect(target));
}

export async function POST(request) {
  if (!(await allowedRate(request))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const cookieTarget = createCookieTarget();
  const result = await exchange(request, cookieTarget, {
    code: typeof body?.code === "string" ? body.code : "",
    access_token: typeof body?.access_token === "string" ? body.access_token : "",
    refresh_token: typeof body?.refresh_token === "string" ? body.refresh_token : ""
  });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return applyPendingCookies(
    cookieTarget.cookies,
    NextResponse.json({ success: true })
  );
}
