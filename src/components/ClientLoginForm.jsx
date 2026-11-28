"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase/client";
import { setSessionCookie } from "../lib/sessionCookie";
import Button from "./ui/Button";

const AUTH_NOTICES = {
  session_expired: "Your session expired. Please sign in again.",
  unauthorized: "That area requires administrator access.",
  admin_unavailable: "Administrator verification is not configured.",
  auth_unavailable: "Authentication is not configured."
};

const safeNextPath = (value) => {
  if (!value || typeof value !== "string") return "/client/dashboard";
  if (!value.startsWith("/") || value.startsWith("//")) return "/client/dashboard";
  return value;
};

export default function ClientLoginForm({ title = "Login" }) {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("error");
    if (reason) {
      const message = AUTH_NOTICES[reason] || "Please sign in to continue.";
      queueMicrotask(() => setNotice(message));
    }

    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => sub?.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    const params = new URLSearchParams(window.location.search);
    router.push(safeNextPath(params.get("next")));
  }, [session, router]);

  const login = async (event) => {
    event.preventDefault();
    if (!supabase) return;
    setError("");
    setNotice("");
    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (signInError) {
      setError(signInError.message);
    } else if (data?.session) {
      setSessionCookie(data.session);
      setSession(data.session);
    }
    setLoading(false);
  };

  const logout = async () => {
    if (!supabase) return;
    setLoading(true);
    await supabase.auth.signOut();
    setLoading(false);
  };

  if (!supabase) {
    return (
      <section className="pt-[120px] px-4 max-w-2xl mx-auto">
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
          Login is unavailable because Supabase environment variables are missing.
          Please set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in
          your deploy environment.
        </div>
      </section>
    );
  }

  return (
    <div className="max-w-md mx-auto py-20 px-4">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
        <p className="text-slate-600 mt-2">Sign in to access your Biozaz account.</p>
      </div>

      {notice ? (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {notice}
        </div>
      ) : null}

      {session ? (
        <div className="space-y-4">
          <p className="text-slate-700">
            Signed in as <strong>{session.user?.email}</strong>
          </p>
          <p className="text-slate-600">Redirecting securely…</p>
          <button
            onClick={logout}
            className="w-full bg-slate-900 text-white py-2 rounded-lg"
            disabled={loading}
          >
            {loading ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      ) : (
        <form onSubmit={login} className="space-y-4 card p-6">
          <label className="block">
            <span className="sr-only">Email address</span>
            <input
              type="email"
              placeholder="Email"
              className="input"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="block">
            <span className="sr-only">Password</span>
            <input
              type="password"
              placeholder="Password"
              className="input"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <Button className="w-full disabled:opacity-60" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
          {error ? <p className="text-red-600 text-sm">{error}</p> : null}
        </form>
      )}
    </div>
  );
}
