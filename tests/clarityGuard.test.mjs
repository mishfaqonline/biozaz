import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

test("CSP allows only specific Clarity/Bing hosts (no wildcard widening)", () => {
  const mw = read("../src/middleware.js");
  assert.match(mw, /https:\/\/www\.clarity\.ms/);
  assert.match(mw, /https:\/\/scripts\.clarity\.ms/);
  assert.match(mw, /https:\/\/c\.bing\.com/);
  assert.doesNotMatch(mw, /\*\.clarity\.ms/);
  assert.doesNotMatch(mw, /\*\.bing\.com/);
});

test("Analytics is not rendered on admin/client/login routes", () => {
  const layout = read("../src/app/layout.jsx");
  assert.match(layout, /isAdminArea/);
  assert.match(layout, /isClientArea/);
  assert.match(layout, /isLoginArea/);
  assert.match(layout, /allowAnalytics/);
  assert.match(layout, /\{allowAnalytics \? <Analytics nonce=\{nonce\} \/> : null\}/);
});
