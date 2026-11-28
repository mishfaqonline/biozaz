import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "./lib/sessionCookie";

const redirectToLogin = (request, reason, clearCookie = false) => {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  if (reason) loginUrl.searchParams.set("error", reason);

  const response = NextResponse.redirect(loginUrl);
  if (clearCookie) {
    response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  }
  return response;
};

const verifyUser = async (token, url, anonKey) => {
  const response = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  if (!response.ok) return null;
  const user = await response.json();
  return user?.id ? user : null;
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

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Password recovery links must remain reachable before sign-in.
  if (pathname === "/client/reset") return NextResponse.next();

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return redirectToLogin(request, "auth_unavailable");

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return redirectToLogin(request);

  const user = await verifyUser(token, url, anonKey);
  if (!user) return redirectToLogin(request, "session_expired", true);

  if (pathname.startsWith("/admin")) {
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceKey) return redirectToLogin(request, "admin_unavailable");
    if (!(await isAdmin(user.id, url, serviceKey))) {
      return redirectToLogin(request, "unauthorized");
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/client/:path*"]
};
