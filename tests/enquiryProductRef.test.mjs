import test from "node:test";
import assert from "node:assert/strict";
import { validateEnquiry } from "../src/lib/enquiries.js";

const base = {
  type: "quote",
  name: "Test User",
  email: "test@example.com",
  phone: "+923001234567",
  message: "Please share details about this product."
};

test("validateEnquiry accepts a numeric product reference", () => {
  const result = validateEnquiry({ ...base, productId: "5" });
  assert.equal(result.ok, true);
  assert.equal(result.value.product_id, "5");
});

test("validateEnquiry accepts a product slug reference", () => {
  const result = validateEnquiry({ ...base, productId: "canon-aplio-go" });
  assert.equal(result.ok, true);
  assert.equal(result.value.product_id, "canon-aplio-go");
});

test("validateEnquiry rejects unsafe product reference", () => {
  const result = validateEnquiry({ ...base, productId: "../bad" });
  assert.equal(result.ok, false);
  assert.equal(result.errors.productId, "Invalid product reference.");
});
