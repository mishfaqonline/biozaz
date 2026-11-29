import { NextResponse } from "next/server";
import { clientError } from "../../../../lib/apiErrors";
import { checkRateLimit, getClientIp } from "../../../../lib/rateLimit";
import {
  applyPendingCookies,
  createCookieTarget,
  createServerSupabase
} from "../../../../lib/supabase/ssr";

export async function POST(request) {
  const ip = getClientIp(request);
  if (
    !(await checkRateLimit({
      store: "auth:password",
      key: ip,
      max: 10,
      windowMs: 600_000
    }))
  ) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const password = String(body?.password || "");
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const { cookies: pendingCookies, response: cookieTarget } = createCookieTarget();
  const supabase = createServerSupabase({ request, response: cookieTarget });
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication is not configured." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const update = await supabase.auth.updateUser({ password });
  if (update.error) {
    console.error("[auth:password]", update.error?.message || update.error);
    return clientError("Unable to update password. Please try again.", 400);
  }

  return applyPendingCookies(
    pendingCookies,
    NextResponse.json({ success: true })
  );
}
