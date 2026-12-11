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

test("client login uses in-memory fallback when DB limiter/store is unavailable", async () => {
  const res = await getLoginThrottle({ ip: "2.2.3.4", email: "client@example.com", portal: "client" });
  assert.equal(res.blocked, false);
  assert.equal(res.captchaRequired, false);
});

test("progressive delay increases after threshold failures (client memory fallback)", async () => {
  const ip = "3.3.3.3";
  const email = "person@example.com";
  for (let i = 0; i < LOGIN_RATE_LIMITS.ipEmail.maxFailures; i++) {
    await recordLoginFailure({ ip, email, portal: "client" });
  }
  const res = await getLoginThrottle({ ip, email, portal: "client" });
  assert.equal(res.blocked, false);
  assert.ok(res.delayMs >= LOGIN_RATE_LIMITS.ipEmail.blockBaseMs);
});

test("applyLoginDelay waits at least requested time", async () => {
  const start = Date.now();
  await applyLoginDelay(30);
  assert.ok(Date.now() - start >= 20);
});
