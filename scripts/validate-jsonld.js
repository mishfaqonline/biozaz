#!/usr/bin/env node
/**
 * Lightweight JSON-LD sanity validator for rendered pages.
 * Usage:
 *   node scripts/validate-jsonld.js http://localhost:3000/ http://localhost:3000/contact
 *
 * Checks:
 * - each <script type="application/ld+json"> contains parseable JSON
 * - object/graph nodes have @context and @type (or @graph)
 * - flags obvious placeholders
 *
 * This is a local sanity check, not a replacement for Google Rich Results Test.
 */
const urls = process.argv.slice(2);
if (urls.length === 0) {
  console.error("Usage: node scripts/validate-jsonld.js <url> [url...]");
  process.exit(2);
}

const BLOCKED_PLACEHOLDERS = ["TODO", "example.com", "CHANGEME"];

const collectNodes = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.flatMap(collectNodes);
  if (typeof value !== "object") return [];
  if (Array.isArray(value["@graph"])) return [value, ...value["@graph"].flatMap(collectNodes)];
  return [value];
};

let failed = false;

for (const url of urls) {
  try {
    const res = await fetch(url, { headers: { "user-agent": "Biozaz-JSONLD-Validator/1.0" } });
    const html = await res.text();
    const scripts = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    if (scripts.length === 0) {
      console.log(`WARN ${url}: no JSON-LD scripts found`);
      continue;
    }
    scripts.forEach((raw, i) => {
      const text = raw.trim();
      for (const marker of BLOCKED_PLACEHOLDERS) {
        if (text.includes(marker)) {
          failed = true;
          console.log(`FAIL ${url} [${i}] contains placeholder marker: ${marker}`);
        }
      }
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        failed = true;
        console.log(`FAIL ${url} [${i}] invalid JSON: ${e.message}`);
        return;
      }
      const nodes = collectNodes(parsed);
      for (const node of nodes) {
        const hasContext = Boolean(node["@context"] || parsed["@context"]);
        const hasType = Boolean(node["@type"] || node["@graph"]);
        if (!hasContext || !hasType) {
          failed = true;
          console.log(`FAIL ${url} [${i}] missing @context/@type: ${JSON.stringify(node).slice(0, 160)}`);
        }
      }
      console.log(`OK   ${url} [${i}] (${nodes.length} node(s))`);
    });
  } catch (e) {
    failed = true;
    console.log(`FAIL ${url} fetch/error: ${e.message}`);
  }
}

process.exit(failed ? 1 : 0);
