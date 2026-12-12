import test from "node:test";
import assert from "node:assert/strict";
import { isCspEnforced, getCspHeaderName } from "../src/lib/csp.js";

test("CSP defaults to report-only when unset", () => {
  assert.equal(isCspEnforced(undefined), false);
  assert.equal(isCspEnforced(""), false);
  assert.equal(getCspHeaderName(undefined), "Content-Security-Policy-Report-Only");
});

test("CSP enforces only when CSP_ENFORCE=1", () => {
  assert.equal(isCspEnforced("1"), true);
  assert.equal(getCspHeaderName("1"), "Content-Security-Policy");
  assert.equal(isCspEnforced("true"), false);
  assert.equal(getCspHeaderName("true"), "Content-Security-Policy-Report-Only");
  assert.equal(isCspEnforced("0"), false);
});
