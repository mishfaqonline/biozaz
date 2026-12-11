import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSupportTicketUpdate,
  buildWarrantyReminderMessage,
  deliverWarrantyReminder,
  escapeLikePattern,
  generateTicketNumber,
  insertNotificationSafely,
  insertTicketWithNumber,
  isAllowedWarrantyStatus,
  SUPPORT_TICKET_MAX_ATTEMPTS
} from "../src/lib/supportWarranty.js";

const USER_ID = "11111111-1111-4111-8111-111111111111";

const sqlLikeMatches = (value, pattern) => {
  let source = "^";
  for (let i = 0; i < pattern.length; i += 1) {
    const char = pattern[i];
    if (char === "\\") {
      i += 1;
      source += String(pattern[i]).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    } else if (char === "%") {
      source += ".*";
    } else if (char === "_") {
      source += ".";
    } else {
      source += char.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`${source}$`, "i").test(value);
};

test("warranty statuses match the documented database constraint", () => {
  assert.equal(isAllowedWarrantyStatus("active"), true);
  assert.equal(isAllowedWarrantyStatus("expired"), true);
  assert.equal(isAllowedWarrantyStatus("pending"), true);
  assert.equal(isAllowedWarrantyStatus("expiring"), false);
  assert.equal(isAllowedWarrantyStatus("claimed"), false);
  assert.equal(isAllowedWarrantyStatus("bogus"), false);
});

test("LIKE wildcards are escaped and matched literally", () => {
  assert.equal(escapeLikePattern("BZ-%"), "BZ-\\%");
  assert.equal(escapeLikePattern("BZ-_"), "BZ-\\_");
  assert.equal(escapeLikePattern("A\\B%_"), "A\\\\B\\%\\_");

  // A raw % is a wildcard; an escaped % is a literal.
  assert.equal(sqlLikeMatches("BZ-OTHER123", "BZ-%"), true);
  assert.equal(sqlLikeMatches("BZ-OTHER123", escapeLikePattern("BZ-%")), false);
  assert.equal(sqlLikeMatches("BZ-ABC_123", escapeLikePattern("BZ-ABC_123")), true);
  assert.equal(sqlLikeMatches("BZ-ABCX123", escapeLikePattern("BZ-ABC_123")), false);
});

test("support updates accept supported statuses and reject notes", () => {
  assert.deepEqual(buildSupportTicketUpdate({ id: "7", status: "closed" }), {
    id: "7",
    status: "closed"
  });
  assert.equal(
    buildSupportTicketUpdate({ id: "7", status: "open", notes: "admin note" }).error,
    "Ticket notes are not supported."
  );
  assert.equal(
    buildSupportTicketUpdate({ id: "7", status: "open", notes: null }).status,
    "open"
  );
  assert.equal(
    buildSupportTicketUpdate({ id: "7", status: "resolved" }).error,
    "Invalid status."
  );
  assert.equal(buildSupportTicketUpdate({ status: "open" }).error, "Ticket id is required.");
});

test("ticket numbers use the tracking format", () => {
  assert.equal(generateTicketNumber(() => "abc-123_def"), "BZ-ABC123DEF");
  assert.match(generateTicketNumber(() => "12345678-1234-4234-8234-123456789012"), /^BZ-[A-Z0-9]{10}$/);
});

const createTicketSupabase = (results) => {
  let calls = 0;
  const ticketNumbers = [];
  return {
    get calls() {
      return calls;
    },
    ticketNumbers,
    from(table) {
      assert.equal(table, "support_tickets");
      return {
        insert(payload) {
          ticketNumbers.push(payload.ticket_number);
          return {
            select: () => ({
              single: async () => {
                const result = results[calls];
                calls += 1;
                return result;
              }
            })
          };
        }
      };
    }
  };
};

test("ticket-number collisions retry a bounded number of times", async () => {
  const threeCollisions = createTicketSupabase([
    { error: { code: "23505" } },
    { error: { code: "23505" } },
    { error: { code: "23505" } }
  ]);
  const exhausted = await insertTicketWithNumber(threeCollisions, { subject: "x" });
  assert.equal(exhausted.error.code, "23505");
  assert.equal(threeCollisions.calls, SUPPORT_TICKET_MAX_ATTEMPTS);

  const recovers = createTicketSupabase([
    { error: { code: "23505" } },
    { data: { id: 1 }, error: null }
  ]);
  const success = await insertTicketWithNumber(recovers, { subject: "x" });
  assert.deepEqual(success.data, { id: 1 });
  assert.equal(recovers.calls, 2);

  const nonCollision = createTicketSupabase([{ error: { code: "42501" } }]);
  const failed = await insertTicketWithNumber(nonCollision, { subject: "x" });
  assert.equal(failed.error.code, "42501");
  assert.equal(nonCollision.calls, 1);
});

const createReminderSupabase = ({
  existing = null,
  existingError = null,
  insertError = null,
  updateError = null
} = {}) => {
  const calls = { lookup: 0, insert: 0, update: 0, insertPayload: null, updatePayload: null };
  return {
    calls,
    from(table) {
      if (table === "notifications") {
        return {
          select() {
            const chain = {
              eq: () => chain,
              limit: () => chain,
              maybeSingle: async () => {
                calls.lookup += 1;
                return { data: existing, error: existingError };
              }
            };
            return chain;
          },
          insert: async (payload) => {
            calls.insert += 1;
            calls.insertPayload = payload;
            return { error: insertError };
          }
        };
      }
      if (table === "warranties") {
        return {
          update: (payload) => {
            calls.update += 1;
            calls.updatePayload = payload;
            return { eq: async () => ({ error: updateError }) };
          }
        };
      }
      throw new Error(`unexpected table ${table}`);
    }
  };
};

const warranty = {
  id: 5,
  client_id: USER_ID,
  product_name: "Xario 200",
  warranty_end: "2026-12-31"
};
const nowIso = "2026-12-06T00:00:00.000Z";

test("reminder message is deterministic and used for duplicate detection", () => {
  assert.equal(buildWarrantyReminderMessage(warranty), "Xario 200 ends on 2026-12-31.");
});

test("successful reminder inserts notification and marks it sent", async () => {
  const supabase = createReminderSupabase();
  const result = await deliverWarrantyReminder({
    supabase,
    warranty,
    settings: { in_app: true },
    nowIso
  });
  assert.equal(result.status, "sent");
  assert.equal(supabase.calls.insert, 1);
  assert.equal(supabase.calls.update, 1);
  assert.equal(supabase.calls.updatePayload.reminder_sent_at, nowIso);
});

test("notification insertion failure does not mark the reminder sent", async () => {
  const logs = [];
  const supabase = createReminderSupabase({
    insertError: { code: "42501", message: "permission denied for table notifications" }
  });
  const result = await deliverWarrantyReminder({
    supabase,
    warranty,
    settings: { in_app: true },
    nowIso,
    logger: { error: (...args) => logs.push(args) }
  });
  assert.equal(result.status, "failed");
  assert.equal(supabase.calls.insert, 1);
  assert.equal(supabase.calls.update, 0);
  assert.equal(logs[0][1].code, "42501");
  assert.equal(JSON.stringify(logs).includes("permission denied"), false);
});

test("an existing reminder is not duplicated and is marked sent", async () => {
  const supabase = createReminderSupabase({ existing: { id: 9 } });
  const result = await deliverWarrantyReminder({
    supabase,
    warranty,
    settings: { in_app: true },
    nowIso
  });
  assert.equal(result.status, "duplicate");
  assert.equal(supabase.calls.insert, 0);
  assert.equal(supabase.calls.update, 1);
});

test("disabled in-app notifications are skipped without marking sent", async () => {
  const supabase = createReminderSupabase();
  const result = await deliverWarrantyReminder({
    supabase,
    warranty,
    settings: { in_app: false },
    nowIso
  });
  assert.equal(result.status, "skipped");
  assert.equal(supabase.calls.lookup, 0);
  assert.equal(supabase.calls.update, 0);
});

test("notification helper reports failures without leaking details", async () => {
  const logs = [];
  const ok = await insertNotificationSafely(
    { from: () => ({ insert: async () => ({ error: null }) }) },
    { title: "x" }
  );
  assert.equal(ok, true);

  const failed = await insertNotificationSafely(
    {
      from: () => ({
        insert: async () => ({ error: { code: "23503", message: "foreign key violation" } })
      })
    },
    { title: "x" },
    { error: (...args) => logs.push(args) }
  );
  assert.equal(failed, false);
  assert.equal(logs[0][1].code, "23503");
  assert.equal(JSON.stringify(logs).includes("foreign key"), false);
});
