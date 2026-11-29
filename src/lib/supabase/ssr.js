import { createServerClient } from "@supabase/ssr";

/**
 * Server-side Supabase sessions use httpOnly cookies. The browser never reads
 * these cookies; middleware forwards a short-lived access token to route
 * handlers through an internal request header so existing server checks keep
 * working without exposing the token to client JavaScript.
 */
export const ACCESS_TOKEN_HEADER = "x-biozaz-access-token";
const LEGACY_SESSION_COOKIE = "biozaz_session";
const COOKIE_PREFIX = "sb-";

const getConfig = () => {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return { url, anonKey };
};

const normalizeCookieOptions = (options = {}) => ({
  ...options,
  httpOnly: true,
  secure: options.secure ?? process.env.NODE_ENV === "production",
  sameSite: options.sameSite || "lax",
  path: options.path || "/"
});

export const createCookieTarget = () => {
  const cookies = [];
  return {
    cookies,
    response: {
      cookies: {
        set(name, value, options) {
          cookies.push({ name, value, options: normalizeCookieOptions(options) });
        }
      }
    }
  };
};

export const applyPendingCookies = (pendingCookies, response) => {
  for (const { name, value, options } of pendingCookies) {
    response.cookies.set(name, value, normalizeCookieOptions(options));
  }
  return response;
};

export const createServerSupabase = ({ request, response } = {}) => {
  const { url, anonKey } = getConfig();
  if (!url || !anonKey || !request?.cookies) return null;

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response?.cookies?.set?.(
            name,
            value,
            normalizeCookieOptions(options)
          );
        });
      }
    }
  });
};

export const clearSupabaseCookies = (request, response) => {
  const names = new Set([LEGACY_SESSION_COOKIE]);
  request?.cookies?.getAll?.().forEach(({ name }) => {
    if (name.startsWith(COOKIE_PREFIX)) names.add(name);
  });

  const options = normalizeCookieOptions({ maxAge: 0 });
  names.forEach((name) => {
    request?.cookies?.set?.(name, "", options);
    response?.cookies?.set?.(name, "", options);
  });
};

/** Reads the access token set by middleware from the httpOnly cookie session. */
export const getRequestToken = (request) => {
  const injected = request.headers.get(ACCESS_TOKEN_HEADER);
  if (injected) return injected;

  // Retained for trusted server-to-server callers only. Browser clients no
  // longer send bearer tokens; their sessions live in httpOnly cookies.
  const auth = request.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : "";
};
