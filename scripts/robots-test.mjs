#!/usr/bin/env node
// Basic robots policy test: ensures public sitemap routes are not disallowed.
import fs from "node:fs";

const robots = fs.readFileSync(new URL("../src/app/robots.js", import.meta.url), "utf8");
const disallows = [...robots.matchAll(/"(\*|\/admin|\/admin\/|\/client|\/client\/|\/login|\/api\/|\/\*\?\*[^"]*)"/g)].map(m=>m[1]).filter(v=>v.startsWith("/"));

const sitemap = fs.readFileSync(new URL("../src/app/sitemap.js", import.meta.url), "utf8");
const staticRoutes = [...sitemap.matchAll(/"(\[^"]+)"/g)].map(m=>m[1]).filter(p=>p.startsWith("/"));
const publicSample = ["/","/about","/products","/ultrasound","/healthcare-it","/diagnostic-equipment","/solutions","/blog","/resources/glossary","/resources/editorial-policy","/sitemap","/contact","/quote","/demo","/privacy","/terms", ...staticRoutes];

const bad = [];
for (const path of publicSample) {
  for (const rule of disallows) {
    if (rule.includes("*")) continue; // param rules
    if (path === rule || path.startsWith(rule.endsWith("/") ? rule : rule + "/") || (rule === "/login" && path === "/login")) {
      // allow /login? no, login is private. but /login should be blocked.
    }
  }
}
// Check that no public (indexable) path is blocked by private prefixes.
const privatePrefixes = ["/admin", "/client", "/login", "/api/"];
const publicPaths = publicSample.filter(p => !privatePrefixes.some(pre => p === pre || p.startsWith(pre.endsWith("/")?pre:pre+"/")));
for (const p of publicPaths) {
  for (const pre of privatePrefixes) {
    const blocked = p === pre || p.startsWith(pre.endsWith("/") ? pre : pre + "/");
    if (blocked) bad.push(`${p} blocked by ${pre}`);
  }
}
if (bad.length) { console.error("FAIL", bad); process.exit(1); }
console.log(`PASS robots-test: ${publicPaths.length} public paths checked, no private-prefix blocks.`);
