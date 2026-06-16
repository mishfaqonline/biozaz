import { useEffect, useState } from "react";
import { supabase } from "./supabase/client";

export const useSupabaseSession = () => {
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => sub?.subscription?.unsubscribe();
  }, []);

  return session;
};

export const useRequireAuth = (redirectTo = "/") => {
  const session = useSupabaseSession();

  useEffect(() => {
    if (session === null) return;
    if (!session) {
      window.location.href = redirectTo;
    }
  }, [session, redirectTo]);

  return session;
};
