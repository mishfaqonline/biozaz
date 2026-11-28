export const SESSION_COOKIE = "biozaz_session";

/**
 * Mirrors the active Supabase access token into a cookie so server middleware
 * can verify it. The token remains the same JWT already used by the browser
 * client; no new credential type is introduced.
 */
export const setSessionCookie = (session) => {
  if (typeof document === "undefined") return;
  const token = session?.access_token;
  if (!token) {
    clearSessionCookie();
    return;
  }

  const expiresIn = session.expires_at
    ? Math.max(60, session.expires_at - Math.floor(Date.now() / 1000))
    : 3600;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(
    token
  )}; path=/; max-age=${expiresIn}; SameSite=Lax${secure}`;
};

export const clearSessionCookie = () => {
  if (typeof document === "undefined") return;
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
};
