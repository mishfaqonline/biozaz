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

  const refresh = useCallback(async () => {
    const request = ++requestRef.current;
    try {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      const json = await response.json();
      if (request === requestRef.current) setUser(json?.user || null);
    } catch {
      if (request === requestRef.current) setUser(null);
    } finally {
      if (request === requestRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    const handleAuthChange = () => refresh();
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

export const signIn = async (email, password) => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    cache: "no-store",
    body: JSON.stringify({ email: String(email || "").trim().toLowerCase(), password })
  });
  let json = {};
  try { json = await response.json(); } catch {}
  const result = {
    ok: response.ok && !json?.error,
    user: json?.data || null,
    error: json?.error || (response.ok ? "" : "Sign in failed. Please try again.")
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
