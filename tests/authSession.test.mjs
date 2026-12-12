import test from "node:test";
import assert from "node:assert/strict";
import { createSessionGetHandler } from "../src/app/api/auth/session/route.js";

const makeRequest = ({ headers = {}, cookies = [] } = {}) => ({
  headers: new Headers(headers),
  cookies: {
    getAll() {
      return cookies;
    }
  }
});

const makeSupabase = ({ user = null, error = null } = {}) => ({
  auth: {
    async getUser() {
      return { data: { user }, error };
    }
  }
});

test("missing token/session returns 401 fail-closed", async () => {
  const GET = createSessionGetHandler({ createServerSupabase: () => null });
  const res = await GET(makeRequest());
  assert.equal(res.status, 401);
  const body = await res.json();
  assert.deepEqual(body, { user: null });
});

test("forged/invalid token returns 401", async () => {
  const GET = createSessionGetHandler({
    createServerSupabase: () => makeSupabase({ user: null, error: { message: "invalid JWT" } })
  });
  const res = await GET(makeRequest({ cookies: [{ name: "sb-x-auth-token", value: "forged" }] }));
  assert.equal(res.status, 401);
  assert.deepEqual(await res.json(), { user: null });
});

test("tampered payload token returns 401", async () => {
  const GET = createSessionGetHandler({
    createServerSupabase: () => makeSupabase({ user: null, error: { message: "bad_jwt" } })
  });
  const res = await GET(makeRequest({ cookies: [{ name: "sb-x-auth-token", value: "tampered.payload.sig" }] }));
  assert.equal(res.status, 401);
});

test("expired token returns 401", async () => {
  const GET = createSessionGetHandler({
    createServerSupabase: () => makeSupabase({ user: null, error: { message: "JWT expired" } })
  });
  const res = await GET(makeRequest({ cookies: [{ name: "sb-x-auth-token", value: "expired" }] }));
  assert.equal(res.status, 401);
});

test("spoofed internal header is ignored and does not authenticate", async () => {
  let receivedRequest = null;
  const GET = createSessionGetHandler({
    createServerSupabase: ({ request }) => {
      receivedRequest = request;
      return makeSupabase({ user: null, error: { message: "Auth session missing!" } });
    }
  });
  const res = await GET(makeRequest({
    headers: { "x-biozaz-access-token": "spoofed.header.payload" },
    cookies: []
  }));
  assert.equal(res.status, 401);
  assert.deepEqual(await res.json(), { user: null });
  // Handler passes request through; it must not use the header as an auth source.
  assert.equal(receivedRequest.headers.get("x-biozaz-access-token"), "spoofed.header.payload");
});

test("valid verified session returns user shape", async () => {
  const GET = createSessionGetHandler({
    createServerSupabase: () => makeSupabase({ user: { id: "u1", email: "a@b.com" } })
  });
  const res = await GET(makeRequest({ cookies: [{ name: "sb-x-auth-token", value: "valid" }] }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { user: { id: "u1", email: "a@b.com" } });
});
