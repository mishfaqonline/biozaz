import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "../../../../lib/rateLimit";
import {
  applyPendingCookies,
  createCookieTarget,
  createServerSupabase
} from "../../../../lib/supabase/ssr";
import {
  applyLoginDelay,
  getLoginThrottle,
  recordLoginFailure,
  recordLoginSuccess,
  verifyTurnstileToken
} from "../../../../lib/authRateLimit";
import { logAuthEvent } from "../../../../lib/authAudit";

const GENERIC_LOGIN_ERROR = "Invalid email or password.";
const LOGIN_TEMPORARILY_UNAVAILABLE = "Login is temporarily unavailable. Please try again shortly.";

export async function POST(request) {
  const ip = getClientIp(request);
  if (
    !(await checkRateLimit({
      store: "auth:login:burst",
      key: ip,
      max: 30,
      windowMs: 600_000
    }))
  ) {
    return NextResponse.json({ error: GENERIC_LOGIN_ERROR }, { status: 429, headers: { "Retry-After": "60" } });
  }

  let body = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  const turnstileToken = String(body?.turnstileToken || "");
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;

  let throttle;
  try {
    throttle = await getLoginThrottle({ ip, email: emailOk ? email : "" });
  } catch {
    console.error("[auth/login] throttle unavailable");
    return NextResponse.json({ error: LOGIN_TEMPORARILY_UNAVAILABLE }, { status: 503, headers: { "Retry-After": "60" } });
  }
  if (throttle.blocked) {
    await logAuthEvent({ eventType: "login_blocked", scope: "auth.login", identifier: email, ip, path: "/api/auth/login", userAgent: request.headers.get("user-agent"), metadata: { reason: "rate_limit" } }).catch(() => {});
    return NextResponse.json(
      { error: GENERIC_LOGIN_ERROR },
      { status: 429, headers: { "Retry-After": String(Math.max(1, throttle.retryAfter || 60)) } }
    );
  }

  if (throttle.captchaRequired) {
    const captcha = await verifyTurnstileToken({ token: turnstileToken, ip });
    if (!captcha.ok) {
      try { await recordLoginFailure({ ip, email: emailOk ? email : "" }); } catch { console.error("[auth/login] failed to record login failure"); }
      await logAuthEvent({ eventType: "login_captcha_failed", scope: "auth.login", identifier: email, ip, path: "/api/auth/login", userAgent: request.headers.get("user-agent"), metadata: { reason: captcha.reason || "captcha_failed" } }).catch(() => {});
      return NextResponse.json({ error: GENERIC_LOGIN_ERROR, captchaRequired: true }, { status: 401 });
    }
  }

  if (!emailOk || !password) {
    await applyLoginDelay(throttle.delayMs);
    try { await recordLoginFailure({ ip, email: emailOk ? email : "" }); } catch { console.error("[auth/login] failed to record login failure"); }
    await logAuthEvent({ eventType: "login_invalid_request", scope: "auth.login", identifier: email, ip, path: "/api/auth/login", userAgent: request.headers.get("user-agent"), metadata: { reason: "invalid_input" } }).catch(() => {});
    return NextResponse.json({ error: GENERIC_LOGIN_ERROR, captchaRequired: throttle.captchaRequired }, { status: 401 });
  }

  const { cookies: pendingCookies, response: cookieTarget } = createCookieTarget();
  const supabase = createServerSupabase({ request, response: cookieTarget });
  if (!supabase) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data?.session) {
    await applyLoginDelay(throttle.delayMs);
    try { await recordLoginFailure({ ip, email }); } catch { console.error("[auth/login] failed to record login failure"); }
    await logAuthEvent({ eventType: "login_failure", scope: "auth.login", identifier: email, ip, path: "/api/auth/login", userAgent: request.headers.get("user-agent"), metadata: { reason: "invalid_credentials" } }).catch(() => {});
    return NextResponse.json({ error: GENERIC_LOGIN_ERROR, captchaRequired: throttle.captchaRequired }, { status: 401 });
  }

  try { await recordLoginSuccess({ ip, email }); } catch { console.error("[auth/login] failed to record login success"); }
  await logAuthEvent({ eventType: "login_success", scope: "auth.login", identifier: email, ip, path: "/api/auth/login", userAgent: request.headers.get("user-agent"), metadata: { userId: data.user?.id || null } }).catch(() => {});

  return applyPendingCookies(
    pendingCookies,
    NextResponse.json({
      data: { id: data.user?.id || null, email: data.user?.email || email }
    })
  );
}
