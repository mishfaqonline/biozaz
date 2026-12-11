import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAdminUserPatch,
  createSerialQueue,
  evaluateAdminUserDeletion,
  isValidAdminUserId,
  mapAdminUser,
  recordAuditSafely
} from "../src/lib/adminUsers.js";

const USER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_ID = "22222222-2222-4222-8222-222222222222";

test("user id validation accepts UUIDs and rejects malformed values", () => {
  assert.equal(isValidAdminUserId(USER_ID), true);
  assert.equal(isValidAdminUserId(` ${USER_ID} `), true);
  assert.equal(isValidAdminUserId("1"), false);
  assert.equal(isValidAdminUserId("' or 1=1 --"), false);
  assert.equal(isValidAdminUserId(""), false);
});

test("suspend only changes the ban state", () => {
  const patch = buildAdminUserPatch({ id: USER_ID, suspended: true });
  assert.deepEqual(patch.authUpdates, { ban_duration: "876000h" });
  assert.deepEqual(patch.profileUpdates, {});
  assert.deepEqual(patch.fields, ["suspended"]);
});

test("unsuspend only clears the ban state", () => {
  const patch = buildAdminUserPatch({ id: USER_ID, suspended: false });
  assert.deepEqual(patch.authUpdates, { ban_duration: "none" });
  assert.deepEqual(patch.profileUpdates, {});
});

test("partial profile update touches only the supplied field", () => {
  const patch = buildAdminUserPatch({ id: USER_ID, name: "New Name" });
  assert.deepEqual(patch.authUpdates, {});
  assert.deepEqual(patch.profileUpdates, { name: "New Name" });
  assert.deepEqual(patch.fields, ["name"]);
});

test("omitted profile fields are never included", () => {
  const patch = buildAdminUserPatch({ id: USER_ID, hospitalName: "City Hospital" });
  assert.deepEqual(Object.keys(patch.profileUpdates), ["hospital_name"]);
});

test("role is rejected as an unsupported field", () => {
  const patch = buildAdminUserPatch({ id: USER_ID, role: "admin" });
  assert.equal(patch.error, "Unsupported field in request.");
});

test("suspended must be a boolean", () => {
  const patch = buildAdminUserPatch({ id: USER_ID, suspended: "true" });
  assert.match(patch.error, /true or false/);
});

test("invalid email, short password and empty required fields are rejected", () => {
  assert.match(
    buildAdminUserPatch({ id: USER_ID, email: "not-an-email" }).error,
    /valid email/
  );
  assert.match(
    buildAdminUserPatch({ id: USER_ID, password: "short" }).error,
    /between 8 and 200/
  );
  assert.match(
    buildAdminUserPatch({ id: USER_ID, name: "   " }).error,
    /cannot be empty/
  );
  assert.match(
    buildAdminUserPatch({ id: USER_ID, contactEmail: "bad" }).error,
    /valid email/
  );
});

test("empty photoUrl clears the photo and no fields is rejected", () => {
  const patch = buildAdminUserPatch({ id: USER_ID, photoUrl: "" });
  assert.deepEqual(patch.profileUpdates, { photo_url: null });
  assert.equal(
    buildAdminUserPatch({ id: USER_ID }).error,
    "No supported fields were provided."
  );
});

test("self-deletion and last-admin deletion are rejected", () => {
  assert.equal(
    evaluateAdminUserDeletion({
      actorId: USER_ID,
      targetId: USER_ID,
      targetRole: "admin",
      adminCount: 2
    }).status,
    403
  );
  assert.equal(
    evaluateAdminUserDeletion({
      actorId: OTHER_ID,
      targetId: USER_ID,
      targetRole: "admin",
      adminCount: 1
    }).status,
    409
  );
  assert.equal(
    evaluateAdminUserDeletion({
      actorId: OTHER_ID,
      targetId: USER_ID,
      targetRole: "admin",
      adminCount: 2
    }).ok,
    true
  );
  assert.equal(
    evaluateAdminUserDeletion({
      actorId: OTHER_ID,
      targetId: USER_ID,
      targetRole: "client",
      adminCount: 1
    }).ok,
    true
  );
});

test("role display uses clients.role, never user_metadata", () => {
  const authUser = {
    id: USER_ID,
    email: "user@example.com",
    user_metadata: { role: "admin", name: "Metadata Name" },
    banned_until: null
  };
  const mapped = mapAdminUser(authUser, { role: "client" });
  assert.equal(mapped.role, "client");
  assert.equal(mapAdminUser(authUser, null).role, "");
});

test("audit success returns true", async () => {
  const supabase = {
    from: () => ({ insert: async () => ({ error: null }) })
  };
  assert.equal(await recordAuditSafely(supabase, { action: "test" }), true);
});

test("audit insert errors are logged safely and return false", async () => {
  const logs = [];
  const supabase = {
    from: () => ({
      insert: async () => ({
        error: { code: "42501", message: "permission denied for table admin_audit_logs" }
      })
    })
  };
  const ok = await recordAuditSafely(
    supabase,
    { action: "test" },
    { error: (...args) => logs.push(args) }
  );
  assert.equal(ok, false);
  assert.equal(logs.length, 1);
  assert.equal(logs[0][1].code, "42501");
  assert.equal(JSON.stringify(logs).includes("permission denied"), false);
});

test("unexpected audit exceptions are contained", async () => {
  const logs = [];
  const supabase = {
    from: () => ({
      insert: async () => {
        throw new Error("connection reset");
      }
    })
  };
  const ok = await recordAuditSafely(
    supabase,
    { action: "test" },
    { error: (...args) => logs.push(args) }
  );
  assert.equal(ok, false);
  assert.equal(logs[0][1].code, "unexpected");
});

test("serial queue runs tasks in order and survives failures", async () => {
  const run = createSerialQueue();
  const events = [];

  const first = run(async () => {
    events.push("a-start");
    await Promise.resolve();
    events.push("a-end");
  });
  const second = run(async () => {
    events.push("b-start");
    events.push("b-end");
  });

  await Promise.all([first, second]);
  assert.deepEqual(events, ["a-start", "a-end", "b-start", "b-end"]);

  await assert.rejects(
    run(async () => {
      throw new Error("expected");
    }),
    /expected/
  );
  assert.equal(await run(async () => "still-works"), "still-works");
});
