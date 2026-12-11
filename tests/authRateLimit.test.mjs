import test from "node:test";
import assert from "node:assert/strict";

// Ensure no real Supabase service client is used.
delete process.env.SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.AUTH_RATE_LIMIT_SECRET;

const mod = await import("../src/lib/authRateLimit.js");
const { getLoginThrottle, recordLoginFailure, applyLoginDelay, LOGIN_RATE_LIMITS } = mod;

test("admin login fails closed when DB limiter/store is unavailable", async () => {
  const res = await getLoginThrottle({ ip: "1.2.3.4", email: "admin@example.com", portal: "admin" });
  assert.equal(res.blocked, true);
  assert.ok(res.retryAfter >= 1);
});

test("client login also fails closed when DB limiter/store is unavailable", async () => {
  const res = await getLoginThrottle({ ip: "2.2.3.4", email: "client@example.com", portal: "client" });
  assert.equal(res.blocked, true);
  assert.ok(res.retryAfter >= 1);
});

test("login failure recording returns fail-closed state when store unavailable", async () => {
  const res = await recordLoginFailure({ ip: "3.3.3.3", email: "person@example.com", portal: "client" });
  // When store is unavailable the limiter returns MAX count (fail closed).
  assert.ok(res.ipEmailCount >= LOGIN_RATE_LIMITS.ipEmail.maxFailures);
});

test("applyLoginDelay waits at least requested time", async () => {
  const start = Date.now();
  await applyLoginDelay(30);
  assert.ok(Date.now() - start >= 20);
});
