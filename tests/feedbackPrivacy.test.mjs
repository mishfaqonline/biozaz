import test from "node:test";
import assert from "node:assert/strict";
import { summarizePublicRatings } from "../src/lib/feedbackPrivacy.js";

test("public summary contains only aggregate fields", () => {
  const summary = summarizePublicRatings([
    {
      id: 1,
      rating: 5,
      message: "Private clinical workflow details",
      client_id: "11111111-1111-4111-8111-111111111111",
      client_name: "Private Client",
      hospital_name: "Private Hospital",
      email: "private@example.com",
      ticket_number: "BZ-SECRET123"
    },
    { id: 2, rating: 4, message: "Another private message" }
  ]);

  assert.deepEqual(Object.keys(summary).sort(), ["averageRating", "count"]);
  assert.equal(summary.averageRating, 4.5);
  assert.equal(summary.count, 2);

  const serialized = JSON.stringify(summary);
  for (const secret of [
    "Private clinical workflow",
    "Private Client",
    "Private Hospital",
    "private@example.com",
    "BZ-SECRET123",
    "client_id"
  ]) {
    assert.equal(serialized.includes(secret), false);
  }
});

test("average and count are calculated from valid ratings", () => {
  assert.deepEqual(summarizePublicRatings([{ rating: 5 }, { rating: 4 }, { rating: 3 }]), {
    averageRating: 4,
    count: 3
  });
  assert.deepEqual(summarizePublicRatings([{ rating: 5 }, { rating: 4 }, { rating: 4 }]), {
    averageRating: 4.33,
    count: 3
  });
});

test("invalid and missing ratings are ignored", () => {
  const summary = summarizePublicRatings([
    { rating: "5" },
    { rating: 0 },
    { rating: 6 },
    { rating: null },
    { rating: "not-a-number" },
    {},
    { rating: 4 }
  ]);
  assert.deepEqual(summary, { averageRating: 4.5, count: 2 });
});

test("empty or malformed input returns a safe empty response", () => {
  for (const input of [[], null, undefined, "not-an-array", {}]) {
    assert.deepEqual(summarizePublicRatings(input), { averageRating: null, count: 0 });
  }
});
