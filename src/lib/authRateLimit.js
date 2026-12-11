import crypto from "node:crypto";
import { createSupabaseServiceClient } from "./supabase/server.js";

export const LOGIN_RATE_LIMITS = {
  ipEmail: { maxFailures: 5, windowMs: 15 * 60 * 1000, blockBaseMs: 2000, blockMaxMs: 16_000 },
  account: { maxFailures: 10, windowMs: 30 * 60 * 1000 },
  ip: { maxAttempts: 20, windowMs: 15 * 60 * 1000, distinctEmails: 8, distinctWindowMs: 10 * 60 * 1000, blockMs: 60 * 60 * 1000 },
  passwordReset: { maxPerEmail: 3, maxPerIp: 10, windowMs: 60 * 60 * 1000 }
};

const getHashSecret = () =>
  process.env.AUTH_RATE_LIMIT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const hashIdentifier = (value) => {
  const secret = getHashSecret();
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return null;
  if (!secret) return crypto.createHash("sha256").update(normalized).digest("hex");
  return crypto.createHmac("sha256", secret).update(normalized).digest("hex");
};

const now = () => Date.now();
const asIso = (ms) => new Date(ms).toISOString();

const memory = globalThis.__biozazAuthRateLimits || (globalThis.__biozazAuthRateLimits = new Map());
const memKey = (scope, keyHash) => `${scope}:${keyHash}`;
const getMem = (scope, keyHash, windowMs) => {
  const k = memKey(scope, keyHash);
  const entry = memory.get(k);
  const n = now();
  if (!entry || entry.windowStart + windowMs <= n) {
    const fresh = { windowStart: n, count: 0, blockedUntil: 0, emails: [] };
    memory.set(k, fresh);
    return fresh;
  }
  if (entry.blockedUntil && entry.blockedUntil <= n) entry.blockedUntil = 0;
  return entry;
};
const saveMem = (scope, keyHash, entry) => memory.set(memKey(scope, keyHash), entry);

const upsertLimit = async ({ scope, keyHash, windowMs, blockMs = 0, increment = true, failClosedOnMissingStore = false }) => {
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    if (failClosedOnMissingStore) {
      return { count: Number.MAX_SAFE_INTEGER, blockedUntil: asIso(now() + 60_000), store: "missing_store_fail_closed" };
    }
    const entry = getMem(scope, keyHash, windowMs);
    if (increment) entry.count += 1;
    if (blockMs > 0) entry.blockedUntil = Math.max(entry.blockedUntil || 0, now() + blockMs);
    saveMem(scope, keyHash, entry);
    return { count: entry.count, blockedUntil: entry.blockedUntil ? asIso(entry.blockedUntil) : null, store: "memory" };
  }

  const { data, error } = await supabase.rpc("check_and_record_login_attempt", {
    p_scope: scope,
    p_key_hash: keyHash,
    p_window_seconds: Math.max(1, Math.ceil(windowMs / 1000)),
    p_block_seconds: Math.max(0, Math.ceil(blockMs / 1000)),
    p_increment: increment
  });

  if (error || !Array.isArray(data) || !data[0]) {
    // If the shared table/function is not installed yet (migration not run), fall back to
    // process-local counters so login is not bricked; this is weaker than shared storage.
    // Any other store error fails closed.
    const msg = String(error?.message || "").toLowerCase();
    const missing = error?.code === "42P01" || error?.code === "42883" || msg.includes("does not exist") || msg.includes("function") || msg.includes("relation");
    if (missing) {
      if (failClosedOnMissingStore) {
        console.warn("[authRateLimit] shared store missing; fail-closed for privileged login");
        return { count: Number.MAX_SAFE_INTEGER, blockedUntil: asIso(now() + 60_000), store: "missing_store_fail_closed" };
      }
      const entry = getMem(scope, keyHash, windowMs);
      if (increment) entry.count += 1;
      if (blockMs > 0) entry.blockedUntil = Math.max(entry.blockedUntil || 0, now() + blockMs);
      saveMem(scope, keyHash, entry);
      console.warn("[authRateLimit] shared store missing; using stricter memory fallback");
      return { count: entry.count, blockedUntil: entry.blockedUntil ? asIso(entry.blockedUntil) : null, store: "memory_fallback" };
    }
    return { count: Number.MAX_SAFE_INTEGER, blockedUntil: asIso(now() + 60_000), store: "error" };
  }
  return { count: Number(data[0].attempt_count || 0), blockedUntil: data[0].blocked_until || null, store: "db" };
};

const isBlocked = (blockedUntil) => {
  if (!blockedUntil) return false;
  const t = new Date(blockedUntil).getTime();
  return Number.isFinite(t) && t > now();
};

const retryAfterSeconds = (blockedUntil) => {
  if (!blockedUntil) return 0;
  const t = new Date(blockedUntil).getTime();
  if (!Number.isFinite(t)) return 0;
  return Math.max(0, Math.ceil((t - now()) / 1000));
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const getLoginThrottle = async ({ ip, email, portal = "client" }) => {
  const failClosedOnMissingStore = portal === "admin";
  const ipHash = hashIdentifier(ip || "unknown-ip");
  const emailHash = hashIdentifier(email || "unknown-email");
  const ipEmailHash = hashIdentifier(`${ip || "unknown-ip"}::${email || "unknown-email"}`);

  const checks = [];
  if (ipHash) {
    checks.push(upsertLimit({ scope: "login:ip:block", keyHash: ipHash, windowMs: LOGIN_RATE_LIMITS.ip.windowMs, increment: false, failClosedOnMissingStore }));
  }
  if (ipEmailHash) {
    checks.push(upsertLimit({ scope: "login:ip-email", keyHash: ipEmailHash, windowMs: LOGIN_RATE_LIMITS.ipEmail.windowMs, increment: false, failClosedOnMissingStore }));
  }
  if (emailHash) {
    checks.push(upsertLimit({ scope: "login:account", keyHash: emailHash, windowMs: LOGIN_RATE_LIMITS.account.windowMs, increment: false, failClosedOnMissingStore }));
  }

  const [ipBlock, ipEmail, account] = await Promise.all(checks);
  const blockedUntil = [ipBlock?.blockedUntil, ipEmail?.blockedUntil].find(isBlocked) || null;
  const failureCount = ipEmail?.count || 0;
  const delayMs = failureCount >= LOGIN_RATE_LIMITS.ipEmail.maxFailures
    ? Math.min(LOGIN_RATE_LIMITS.ipEmail.blockMaxMs, LOGIN_RATE_LIMITS.ipEmail.blockBaseMs * (2 ** Math.max(0, failureCount - LOGIN_RATE_LIMITS.ipEmail.maxFailures)))
    : 0;
  const captchaRequired = (account?.count || 0) >= LOGIN_RATE_LIMITS.account.maxFailures;
  return {
    blocked: isBlocked(blockedUntil),
    blockedUntil,
    retryAfter: retryAfterSeconds(blockedUntil),
    delayMs,
    captchaRequired,
    keys: { ipHash, emailHash, ipEmailHash }
  };
};

export const recordLoginFailure = async ({ ip, email, portal = "client" }) => {
  const failClosedOnMissingStore = portal === "admin";
  const ipHash = hashIdentifier(ip || "unknown-ip");
  const emailHash = hashIdentifier(email || "unknown-email");
  const ipEmailHash = hashIdentifier(`${ip || "unknown-ip"}::${email || "unknown-email"}`);
  const distinctKey = ipHash ? `login:ip-distinct:${ipHash}` : null;

  const results = [];
  if (ipEmailHash) results.push(upsertLimit({ scope: "login:ip-email", keyHash: ipEmailHash, windowMs: LOGIN_RATE_LIMITS.ipEmail.windowMs, increment: true, failClosedOnMissingStore }));
  if (emailHash) results.push(upsertLimit({ scope: "login:account", keyHash: emailHash, windowMs: LOGIN_RATE_LIMITS.account.windowMs, increment: true, failClosedOnMissingStore }));
  if (ipHash) results.push(upsertLimit({ scope: "login:ip", keyHash: ipHash, windowMs: LOGIN_RATE_LIMITS.ip.windowMs, increment: true, failClosedOnMissingStore }));

  const [ipEmail, account, ipCount] = await Promise.all(results);

  // Track distinct emails per IP in memory only (best-effort; DB schema is generic counters).
  let distinctCount = 0;
  if (ipHash) {
    const entry = getMem("login:ip-distinct", ipHash, LOGIN_RATE_LIMITS.ip.distinctWindowMs);
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (normalizedEmail && !entry.emails.includes(normalizedEmail)) entry.emails.push(normalizedEmail);
    distinctCount = entry.emails.length;
    saveMem("login:ip-distinct", ipHash, entry);
  }

  if (ipHash && ipCount && ipCount.count >= LOGIN_RATE_LIMITS.ip.maxAttempts) {
    await upsertLimit({ scope: "login:ip:block", keyHash: ipHash, windowMs: LOGIN_RATE_LIMITS.ip.windowMs, blockMs: LOGIN_RATE_LIMITS.ip.blockMs, increment: false, failClosedOnMissingStore });
  }
  if (ipHash && distinctCount >= LOGIN_RATE_LIMITS.ip.distinctEmails) {
    await upsertLimit({ scope: "login:ip:block", keyHash: ipHash, windowMs: LOGIN_RATE_LIMITS.ip.distinctWindowMs, blockMs: LOGIN_RATE_LIMITS.ip.blockMs, increment: false, failClosedOnMissingStore });
  }

  return { ipEmailCount: ipEmail?.count || 0, accountCount: account?.count || 0, ipCount: ipCount?.count || 0, distinctCount };
};

export const recordLoginSuccess = async ({ ip, email }) => {
  // Do not clear account-wide counters automatically; keep evidence for abuse.
  // Clear IP+email failure counter on successful auth for usability.
  const ipEmailHash = hashIdentifier(`${ip || "unknown-ip"}::${email || "unknown-email"}`);
  const supabase = createSupabaseServiceClient();
  if (supabase && ipEmailHash) {
    await supabase.from("auth_rate_limits").delete().eq("scope", "login:ip-email").eq("key_hash", ipEmailHash);
  } else if (ipEmailHash) {
    memory.delete(memKey("login:ip-email", ipEmailHash));
  }
};

export const applyLoginDelay = async (ms) => {
  if (ms > 0) await sleep(ms);
};

export const verifyTurnstileToken = async ({ token, ip }) => {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: false, skipped: true, reason: "not_configured" };
  if (!token) return { ok: false, skipped: false, reason: "missing" };
  try {
    const body = new URLSearchParams();
    body.set("secret", secret);
    body.set("response", token);
    if (ip) body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store"
    });
    const json = await res.json().catch(() => ({}));
    return { ok: Boolean(json?.success), skipped: false, reason: json?.success ? "ok" : "failed" };
  } catch {
    // Fail closed when CAPTCHA is required.
    return { ok: false, skipped: false, reason: "verify_error" };
  }
};

export const getTurnstileSiteKey = () => process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
