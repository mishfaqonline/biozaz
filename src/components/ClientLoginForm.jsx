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

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

const safeNextPath = (value) => {
  const fallback = "/client/dashboard";
  if (!value || typeof value !== "string") return fallback;
  try {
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
  const [captchaRequired, setCaptchaRequired] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("error");
    if (reason) queueMicrotask(() => setNotice(AUTH_NOTICES[reason] || "Please sign in to continue."));
  }, []);

  useEffect(() => {
    if (loading || !user) return;
    const params = new URLSearchParams(window.location.search);
    router.replace(safeNextPath(params.get("next")));
  }, [user, loading, router]);

  useEffect(() => {
    if (!captchaRequired || !TURNSTILE_SITE_KEY) return;
    if (window.turnstile) return;
    const existing = document.querySelector('script[data-turnstile="true"]');
    if (existing) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = "true";
    document.head.appendChild(script);
  }, [captchaRequired]);

  useEffect(() => {
    if (!captchaRequired || !TURNSTILE_SITE_KEY) return;
    let cancelled = false;
    const render = () => {
      if (cancelled || !window.turnstile) return;
      const el = document.getElementById("turnstile-login");
      if (!el || el.dataset.rendered === "true") return;
      el.dataset.rendered = "true";
      window.turnstile.render(el, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => setTurnstileToken(token || ""),
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken("")
      });
    };
    const id = window.setInterval(render, 200);
    render();
    return () => { cancelled = true; window.clearInterval(id); };
  }, [captchaRequired]);

  const login = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    const result = await signIn(email, password, turnstileToken, "client");
    if (result?.captchaRequired) setCaptchaRequired(true);
    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      setSubmitting(false);
      return;
    }
    await refresh();
    const params = new URLSearchParams(window.location.search);
    window.location.assign(safeNextPath(params.get("next")));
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
          <input type="email" placeholder="Email" className="input" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="block">
          <span className="sr-only">Password</span>
          <input type="password" placeholder="Password" className="input" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {captchaRequired ? (
          <div className="space-y-2">
            <p className="text-xs text-slate-600">Extra verification is required before trying again.</p>
            {TURNSTILE_SITE_KEY ? <div id="turnstile-login" className="min-h-[65px]" /> : <p className="text-xs text-amber-700">Verification is temporarily unavailable. Please try again later.</p>}
          </div>
        ) : null}
        <Button type="submit" className="w-full disabled:opacity-60" disabled={submitting || (captchaRequired && TURNSTILE_SITE_KEY && !turnstileToken)}>
          {submitting ? "Signing in..." : "Sign In"}
        </Button>
        {error ? <p className="text-red-600 text-sm">{error}</p> : null}
      </form>
    </div>
  );
}
