import { NextResponse } from "next/server";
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
      store: "auth:login",
      key: ip,
      max: 10,
      windowMs: 600_000
    }))
  ) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please try again later." },
      { status: 429 }
    );
  }

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const email = String(body?.email || "").trim();
  const password = String(body?.password || "");
  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const { cookies: pendingCookies, response: cookieTarget } = createCookieTarget();
  const supabase = createServerSupabase({ request, response: cookieTarget.response });
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication is not configured." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  if (error || !data?.session) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  return applyPendingCookies(
    pendingCookies,
    NextResponse.json({
      data: { id: data.user?.id || null, email: data.user?.email || email }
    })
  );
}
