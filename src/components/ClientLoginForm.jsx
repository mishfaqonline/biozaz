"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useAuthUser } from "../lib/useAuth";
import Button from "./ui/Button";

const AUTH_NOTICES = {
  session_expired: "Your session expired. Please sign in again.",
  sign_in_required: "Please sign in to continue.",
  unauthorized: "That area requires administrator access.",
  admin_unavailable: "Administrator verification is not configured.",
  auth_unavailable: "Authentication is not configured."
};

const safeNextPath = (value) => {
  const fallback = "/client/dashboard";
  if (!value || typeof value !== "string") return fallback;
  try {
    // Resolving against the current origin rejects "//host", "/\host" and
    // any absolute URL while preserving legitimate relative paths.
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    if (/[\r\n]/.test(value)) return fallback;
    return `${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
};

export default function ClientLoginForm({ title = "Login" }) {
  const router = useRouter();
  const { user, loading, refresh } = useAuthUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("error");
    if (reason) {
      const message = AUTH_NOTICES[reason] || "Please sign in to continue.";
      queueMicrotask(() => setNotice(message));
    }
  }, []);

  useEffect(() => {
    if (loading || !user) return;
    const params = new URLSearchParams(window.location.search);
    router.replace(safeNextPath(params.get("next")));
  }, [user, loading, router]);

  const login = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    const result = await signIn(email, password);
    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      setSubmitting(false);
      return;
    }
    await refresh();
    const params = new URLSearchParams(window.location.search);
    const nextPath = safeNextPath(params.get("next"));
    // Full navigation ensures the new httpOnly session cookie is applied for middleware/SSR.
    window.location.assign(nextPath);
  };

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
        <Button type="submit" className="w-full disabled:opacity-60" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}
        </Button>
        {error ? <p className="text-red-600 text-sm">{error}</p> : null}
      </form>
    </div>
  );
}
