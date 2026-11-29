"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase/client";
import PageShell from "../../components/ui/PageShell";
import Button from "../../components/ui/Button";

export default function ClientResetPage() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
      }
    });
    return () => sub?.subscription?.unsubscribe();
  }, []);

  const updatePassword = async (e) => {
    e.preventDefault();
    setStatus("");
    if (!password || password.length < 8) {
      setStatus("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setStatus(error.message);
    } else {
      setStatus("Password updated. You can sign in now.");
    }
    setLoading(false);
  };

  if (!supabase) {
    return (
      <PageShell>
        <div className="max-w-2xl mx-auto">
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
            Password reset is unavailable because Supabase environment variables are missing.
            Please set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in
            your deploy environment.
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="max-w-md mx-auto">
        <div className="card p-6">
          <h1 className="text-2xl font-bold text-slate-900">Reset Password</h1>
          {!ready ? (
            <p className="text-slate-600 mt-2">
              Open the reset link from your email to continue.
            </p>
          ) : (
            <form onSubmit={updatePassword} className="mt-4 space-y-4">
              <input
                type="password"
                placeholder="New password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button className="w-full" disabled={loading}>
                {loading ? "Updating..." : "Update Password"}
              </Button>
            </form>
          )}
          {status && <p className="text-sm text-slate-600 mt-3">{status}</p>}
        </div>
      </div>
    </PageShell>
  );
}
