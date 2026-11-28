"use client";

import { useEffect } from "react";
import { supabase } from "../lib/supabase/client";
import { clearSessionCookie, setSessionCookie } from "../lib/sessionCookie";

/** Keeps the server-visible session cookie in sync with Supabase auth state. */
export default function SessionCookieSync() {
  useEffect(() => {
    if (!supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => setSessionCookie(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionCookie(session);
    });

    return () => {
      sub?.subscription?.unsubscribe();
      clearSessionCookie();
    };
  }, []);

  return null;
}
