#!/usr/bin/env node
/**
 * Validate JSON-LD blocks on key rendered pages.
 * Usage:
 *   node scripts/validate-schema.mjs --base-url=http://localhost:3000
 * Exits 1 if any JSON-LD block is invalid or required schema is missing.
 */
const args = process.argv.slice(2);
const getArg = (name, fallback = "") => {
  const hit = args.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : fallback;
};
const base = (getArg("--base-url", process.env.SEO_CHECK_BASE_URL || "http://localhost:3000")).replace(/\/$/, "");

const pages = ["/", "/products", "/ultrasound", "/healthcare-it", "/about", "/contact", "/blog", "/solutions/pacs"];
const requiredTypes = {
  "/": ["Organization", "WebSite", "BreadcrumbList", "FAQPage"],
  "/products": ["CollectionPage", "BreadcrumbList"],
  "/ultrasound": ["BreadcrumbList", "FAQPage"],
  "/healthcare-it": ["BreadcrumbList", "FAQPage"]
};

const fail = (msg) => { console.error(`FAIL ${msg}`); process.exitCode = 1; };
const ok = (msg) => console.log(`PASS ${msg}`);

const flat = (v, out = []) => {
  if (!v) return out;
  if (Array.isArray(v)) { v.forEach((x) => flat(x, out)); return out; }
  if (typeof v === "object") { out.push(v); Object.values(v).forEach((x) => flat(x, out)); }
  return out;
};

async function main() {
  for (const path of pages) {
    const url = `${base}${path}`;
    let html;
    try {
      const res = await fetch(url, { headers: { "user-agent": "biozaz-schema-check/1.0" } });
      if (res.status !== 200) { fail(`${path} returned ${res.status}`); continue; }
      html = await res.text();
    } catch (e) { fail(`${path} fetch failed: ${e.message}`); continue; }

    const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    if (blocks.length === 0) { fail(`${path} has no JSON-LD`); continue; }
    const types = new Set();
    let bad = false;
    for (const b of blocks) {
      try {
        const value = JSON.parse(b[1].trim());
        for (const obj of flat(value)) {
          const t = obj["@type"];
          if (Array.isArray(t)) t.forEach((x) => types.add(x)); else if (t) types.add(t);
        }
      } catch (e) {
        bad = true;
        fail(`${path} invalid JSON-LD: ${e.message}`);
      }
    }
    if (!bad) ok(`${path} JSON-LD valid (${blocks.length} blocks)`);
    for (const req of (requiredTypes[path] || [])) {
      if (!types.has(req)) fail(`${path} missing required schema type ${req}`); else ok(`${path} has ${req}`);
    }
  }
  if (process.exitCode) { console.error("Schema validation failed."); process.exit(process.exitCode); }
  console.log("Schema validation passed.");
}
main().catch((e) => { console.error(e); process.exit(1); });
