"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

const AUTH_CHANGE_EVENT = "biozaz:auth-changed";
const AuthContext = createContext({ user: null, loading: true, refresh: async () => {} });

export const notifyAuthChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const requestRef = useRef(0);
  const lastRefreshRef = useRef(0);

  const refresh = useCallback(async ({ force = false } = {}) => {
    const now = Date.now();
    // Avoid refetch storms from focus/visibility/scroll-adjacent browser events.
    if (!force && now - lastRefreshRef.current < 15000) return;
    lastRefreshRef.current = now;

    const request = ++requestRef.current;
    try {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      if (!response.ok) {
        // Transient server/network failure: keep current auth state to prevent UI flicker.
        return;
      }
      const json = await response.json();
      if (request === requestRef.current) {
        const nextUser = json?.user || null;
        setUser((prev) => {
          // Background refresh: don't drop an existing session on ambiguous null.
          if (!force && !nextUser && prev) return prev;
          if (prev?.id === nextUser?.id && (prev?.email || null) === (nextUser?.email || null)) return prev;
          return nextUser;
        });
      }
    } catch {
      // Transient network failure: keep current auth state to prevent UI flicker.
    } finally {
      if (request === requestRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh({ force: true });

    const handleAuthChange = () => refresh({ force: true });
    const handleFocus = () => refresh();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };

    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [refresh]);

  const value = useMemo(() => ({ user, loading, refresh }), [user, loading, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthUser = () => useContext(AuthContext);

export const useRequireAuth = (redirectTo = "/login") => {
  const { user, loading } = useAuthUser();

  useEffect(() => {
    if (loading || user) return;
    window.location.href = redirectTo;
  }, [loading, user, redirectTo]);

  return user;
};

export const signIn = async (email, password, turnstileToken = "", portal = "client") => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    cache: "no-store",
    body: JSON.stringify({
      email: String(email || "").trim().toLowerCase(),
      password,
      turnstileToken: String(turnstileToken || ""),
      portal: portal === "admin" ? "admin" : "client"
    })
  });
  let json = {};
  try { json = await response.json(); } catch {}
  const result = {
    ok: response.ok && !json?.error,
    user: json?.data || null,
    error: json?.error || (response.ok ? "" : "Sign in failed. Please try again."),
    captchaRequired: Boolean(json?.captchaRequired)
  };
  if (result.ok) notifyAuthChange();
  return result;
};

export const signOut = async () => {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // The local UI state is cleared by the caller regardless of network status.
  } finally {
    notifyAuthChange();
  }
};
