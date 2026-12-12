import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_HEADER,
  applyPendingCookies,
  clearSupabaseCookies,
  createCookieTarget,
  createServerSupabase
} from "./lib/supabase/ssr";

// CSP rollout default is report-only for safe preview/staging verification.
// Set CSP_MODE=enforce in production only after confirming no blocked resources.
const CSP_ENFORCE = String(process.env.CSP_MODE || "report-only").trim().toLowerCase() === "enforce";
const CSP_HEADER = CSP_ENFORCE ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only";
const isDev = process.env.NODE_ENV !== "production";

const getSupabaseOrigin = () => {
  const configured =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  try {
    const url = new URL(configured || "");
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
};

export const buildContentSecurityPolicy = (nonce, { secure = false } = {}) => {
  const supabaseOrigin = getSupabaseOrigin();
  const devEval = isDev ? " 'unsafe-eval'" : "";
  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${devEval} https://www.googletagmanager.com https://challenges.cloudflare.com https://www.clarity.ms https://scripts.clarity.ms`,
    `style-src 'self' 'nonce-${nonce}'`,
    // Inline style attributes are used by the UI; inline style elements need a nonce.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data: https:",
    `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ""} https://www.google-analytics.com https://region1.google-analytics.com https://challenges.cloudflare.com https://www.clarity.ms https://scripts.clarity.ms https://c.bing.com`,
    "frame-src https://www.google.com https://www.google.com/maps https://maps.google.com https://challenges.cloudflare.com",
    "worker-src 'self' blob:"
  ];
  // Only upgrade subresource requests when the document itself was served over
  // HTTPS. On a plain-HTTP origin (for example a phone previewing the LAN
  // address http://192.168.x.x:3000) this directive would rewrite every
  // same-origin stylesheet, script and image to https:// and fail with
  // ERR_SSL_PROTOCOL_ERROR, leaving the page unstyled and unhydrated.
  if (secure) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
};

const isAdmin = async (userId, url, serviceKey) => {
  const response = await fetch(
    `${url}/rest/v1/clients?id=eq.${encodeURIComponent(userId)}&select=role`,
    {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      cache: "no-store"
    }
  );
  if (!response.ok) return false;
  const rows = await response.json();
  return Array.isArray(rows) && rows[0]?.role === "admin";
};

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const isAllowedMutation = (request) => {
  if (SAFE_METHODS.has(request.method)) return true;

  // Server-to-server callers (for example the cron endpoint) authenticate with
  // Authorization rather than browser cookies, so CSRF does not apply to them.
  if (request.headers.get("authorization")) return true;
  if (request.headers.get("x-cron-secret")) return true;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).origin === request.nextUrl.origin;
    } catch {
      return false;
    }
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  return fetchSite === "same-origin" || fetchSite === "none";
};

// Public content must remain reachable without a session. Only account and
// administration areas require authentication at the edge.
const PROTECTED_PREFIXES = ["/admin", "/client"];
const isProtectedPath = (pathname) => {
  // /client is the sign-in page; /client/reset is public for recovery links.
  if (pathname === "/login" || pathname === "/client" || pathname === "/client/reset") {
    return false;
  }
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
};

const LEGACY_PRODUCT_REDIRECTS = {
  "/products/canon-aplio-go-ultrasound": "/products/canon-aplio-go"
};

export async function middleware(request) {
  const legacyRedirectTarget = LEGACY_PRODUCT_REDIRECTS[request.nextUrl.pathname];
  if (legacyRedirectTarget) {
    const url = request.nextUrl.clone();
    url.pathname = legacyRedirectTarget;
    return NextResponse.redirect(url, 301);
  }

  const nonce = btoa(crypto.randomUUID());
  // Trust the proxy header when present, otherwise the request URL protocol.
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const secure =
    (forwardedProto || request.nextUrl.protocol.replace(/:$/, "")) === "https";
  const csp = buildContentSecurityPolicy(nonce, { secure });
  const requestHeaders = new Headers(request.headers);

  // This header is internal: never accept one supplied by a browser.
  requestHeaders.delete(ACCESS_TOKEN_HEADER);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set(CSP_HEADER, csp);
  // Lets the root layout render the administration area without the public
  // marketing header/footer while keeping every route on one App Router tree.
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  const nextRequest = new NextRequest(request.url, { headers: requestHeaders });
  const { cookies: pendingCookies, response: cookieTarget } = createCookieTarget();

  const finish = (response) => {
    applyPendingCookies(pendingCookies, response);
    response.headers.set(CSP_HEADER, csp);
    return response;
  };

  const continueRequest = () =>
    finish(NextResponse.next({ request: { headers: requestHeaders } }));

  const redirectToLogin = (reason, clearCookie = false) => {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    // Preserve the destination when a signed-out or expired visitor came from
    // a protected page. Authorization and configuration failures must not send
    // an already signed-in user back into the page that rejects them.
    if (reason === "session_expired" || reason === "sign_in_required") {
      loginUrl.searchParams.set(
        "next",
        `${request.nextUrl.pathname}${request.nextUrl.search}`
      );
    }
    if (reason) loginUrl.searchParams.set("error", reason);
    if (clearCookie) clearSupabaseCookies(nextRequest, cookieTarget);
    return finish(NextResponse.redirect(loginUrl));
  };

  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/") && !isAllowedMutation(request)) {
    return finish(
      NextResponse.json({ error: "Invalid request origin." }, { status: 403 })
    );
  }

  const supabase = createServerSupabase({
    request: nextRequest,
    response: cookieTarget
  });

  // Route handlers enforce their own authorization. Forward the session to
  // them through the internal header only when a real cookie session exists.
  if (pathname.startsWith("/api/")) {
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session?.access_token) {
        requestHeaders.set(ACCESS_TOKEN_HEADER, data.session.access_token);
      }
      requestHeaders.set("cookie", nextRequest.cookies.toString());
    }
    return continueRequest();
  }

  // Marketing, product, blog, legal and login pages are deliberately public.
  if (!isProtectedPath(pathname)) {
    if (supabase) requestHeaders.set("cookie", nextRequest.cookies.toString());
    return continueRequest();
  }

  if (!supabase) return redirectToLogin("auth_unavailable");

  const hasSessionCookie =
    request.cookies
      .getAll()
      .some(
        (cookie) =>
          cookie.name.startsWith("sb-") && cookie.name.endsWith("-auth-token")
      ) || request.cookies.has("biozaz_session");

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    // A visitor with no auth cookie simply needs to sign in. Calling that an
    // "expired session" is misleading and made the admin login page look broken.
    if (hasSessionCookie) return redirectToLogin("session_expired", true);
    return redirectToLogin("sign_in_required");
  }

  if (pathname.startsWith("/admin")) {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) return redirectToLogin("admin_unavailable");
    if (!(await isAdmin(data.user.id, url, serviceKey))) {
      return redirectToLogin("unauthorized");
    }
  }

  requestHeaders.set("cookie", nextRequest.cookies.toString());
  return continueRequest();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
