"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase/client";
import Button from "./ui/Button";

export default function ClientLoginForm({ title = "Login" }) {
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

  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) router.push("/client/dashboard");
  }, [session]);

  const login = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setLoading(false);
  };

  const logout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto py-20 px-4">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
        <p className="text-slate-600 mt-2">
          Welcome back to Biozaz — trusted by clinics, hospitals, and medical teams.
        </p>
      </div>

      {session ? (
        <div className="space-y-4">
          <p className="text-slate-700">
            Signed in as <strong>{session.user?.email}</strong>
          </p>
          <p className="text-slate-600">Redirecting to products...</p>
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
          <input
            type="email"
            placeholder="Email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button className="w-full disabled:opacity-60" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
          {error && <p className="text-red-600 text-sm">{error}</p>}
        </form>
      )}
    </div>
  );
}
