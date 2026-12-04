"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut, useAuthUser } from "../../lib/useAuth";
import PageShell from "../../components/ui/PageShell";
import Button from "../../components/ui/Button";

const parseRecoveryParams = () => {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const query = new URLSearchParams(window.location.search);
  const code = query.get("code") || params.get("code");
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  return {
    code,
    access_token: accessToken,
    refresh_token: refreshToken
  };
};

export default function ClientResetPage() {
  const router = useRouter();
  const { user, loading: authLoading, refresh } = useAuthUser();
  const processedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const exchangeRecoveryLink = async () => {
      const recovery = parseRecoveryParams();
      const hasRecovery = recovery.code || (recovery.access_token && recovery.refresh_token);

      if (hasRecovery) {
        if (processedRef.current) return;
        processedRef.current = true;
        const response = await fetch("/api/auth/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(recovery)
        });
        if (response.ok) await refresh();
        queueMicrotask(() => setReady(response.ok));
        queueMicrotask(() => setChecking(false));
        return;
      }

      if (authLoading) return;
      queueMicrotask(() => setReady(Boolean(user)));
      queueMicrotask(() => setChecking(false));
    };

    exchangeRecoveryLink();
  }, [authLoading, refresh, user]);

  const updatePassword = async (e) => {
    e.preventDefault();
    setStatus("");
    if (password.length < 8) {
      setStatus("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    const response = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    const json = await response.json();
    if (!response.ok || json.error) {
      setStatus(json.error || "Unable to update password.");
      setLoading(false);
      return;
    }
    await signOut();
    router.refresh();
    router.replace("/login?error=session_expired");
  };

  return (
    <PageShell>
      <div className="max-w-md mx-auto">
        <div className="card p-6">
          <h1 className="text-2xl font-bold text-slate-900">Reset Password</h1>
          {checking ? (
            <p className="text-slate-600 mt-2">Checking your recovery link…</p>
          ) : !ready ? (
            <p className="text-slate-600 mt-2">
              Open a current reset link from your email to continue.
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
              <Button type="submit" className="w-full" disabled={loading}>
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
