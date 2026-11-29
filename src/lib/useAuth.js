"use client";

import { useCallback, useEffect, useState } from "react";

export const useAuthUser = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      const json = await response.json();
      queueMicrotask(() => setUser(json?.user || null));
    } catch {
      queueMicrotask(() => setUser(null));
    } finally {
      queueMicrotask(() => setLoading(false));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { user, loading, refresh };
};

export const useRequireAuth = (redirectTo = "/") => {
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
    body: JSON.stringify({ email, password })
  });
  const json = await response.json();
  return {
    ok: response.ok && !json.error,
    user: json?.data || null,
    error: json?.error || ""
  };
};

export const signOut = async () => {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // The local UI state is cleared by the caller regardless of network status.
  }
};
