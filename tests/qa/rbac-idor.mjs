#!/usr/bin/env node
/**
 * Safe RBAC/IDOR smoke helper (read-only checks by default).
 * Reads credentials from env vars only. Does NOT create/modify data.
 *
 * Usage:
 *   node tests/qa/rbac-idor.mjs --base-url=http://localhost:3000
 *
 * Optional env vars:
 *   QA_ADMIN_EMAIL, QA_ADMIN_PASSWORD
 *   QA_CLIENT_A_EMAIL, QA_CLIENT_A_PASSWORD
 *   QA_CLIENT_B_EMAIL, QA_CLIENT_B_PASSWORD
 */
const args = new Map(process.argv.slice(2).map((a) => {
  const [k, v] = a.startsWith("--") ? a.slice(2).split("=") : [a, ""];
  return [k, v ?? ""];
}));

const baseUrl = (args.get("base-url") || "http://localhost:3000").replace(/\/$/, "");
const allowed = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(baseUrl) || args.get("allow-nonlocal") === "YES_I_UNDERSTAND";
if (!allowed) {
  console.error("Refusing to run against non-local URL without --allow-nonlocal=YES_I_UNDERSTAND. Pass an explicit local --base-url.");
  process.exit(2);
}

const bypassSecret = process.env.VERCEL_BYPASS_SECRET || "";
const withBypass = (headers = {}) =>
  bypassSecret ? { ...headers, "x-vercel-protection-bypass": bypassSecret } : { ...headers };

const check = (name, ok, detail = "") => console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` - ${detail}` : ""}`);

const get = async (path, init = {}) =>
  fetch(`${baseUrl}${path}`, {
    redirect: "manual",
    cache: "no-store",
    ...init,
    headers: withBypass({ ...(init.headers || {}) })
  });

(async () => {
  const session = await get("/api/auth/session");
  const sessionJson = await session.json().catch(() => ({}));
  check("anon_session_fail_closed", session.status === 401 && sessionJson?.user === null, `status=${session.status}`);

  const admin = await get("/admin");
  const loc = admin.headers.get("location") || "";
  check("admin_redirects_when_logged_out", [301,302,307,308].includes(admin.status) && loc.includes("/login"), `status=${admin.status}`);

  const spoof = await get("/api/products/price?id=1", { headers: { "x-biozaz-access-token": "spoofed" } });
  check("spoofed_internal_header_rejected", spoof.status === 401, `status=${spoof.status}`);

  console.log("NOTE: Authenticated IDOR checks require QA_* env credentials and should be run only against approved local/preview targets.");
})();
