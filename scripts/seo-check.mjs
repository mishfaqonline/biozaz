#!/usr/bin/env node
/**
 * Local/remote SEO smoke check (rendered HTML).
 * Usage: node scripts/seo-check.mjs --base-url=http://localhost:3000
 */
const args = process.argv.slice(2);
const getArg = (name, fallback = "") => {
  const hit = args.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : fallback;
};
const base = (getArg("--base-url", process.env.SEO_CHECK_BASE_URL || "http://localhost:3000")).replace(/\/$/, "");

const pages = [
  { path: "/", name: "home", expectFaqParity: true },
  { path: "/products", name: "products" },
  { path: "/products/canon-aplio-go", name: "product-ultrasound", expectFaqParity: true },
  { path: "/products/biozaz-web-based-pacs-dicom-viewer", name: "product-healthcare-it", expectFaqParity: true },
  { path: "/about", name: "about" },
  { path: "/contact", name: "contact" },
  { path: "/quote", name: "quote" },
  { path: "/demo", name: "demo" },
  { path: "/ultrasound", name: "ultrasound-category" },
  { path: "/healthcare-it", name: "healthcare-it-category" }
];

const failures = [];
const warns = [];
const ok = (msg) => console.log(`PASS ${msg}`);
const fail = (msg) => { failures.push(msg); console.log(`FAIL ${msg}`); };
const warn = (msg) => { warns.push(msg); console.log(`WARN ${msg}`); };

const decode = (s = "") => s
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

const stripTags = (s = "") => decode(s.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "));

const match1 = (html, re) => {
  const m = html.match(re);
  return m ? decode(m[1] || "") : "";
};

async function fetchText(url) {
  const res = await fetch(url, { redirect: "follow", headers: { "user-agent": "biozaz-seo-check/1.0" } });
  const text = await res.text();
  return { res, text };
}

function extractJsonLd(html) {
  const blocks = [];
  const re = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const raw = m[1].trim();
    try {
      blocks.push({ ok: true, raw, value: JSON.parse(raw) });
    } catch (e) {
      blocks.push({ ok: false, raw, error: String(e.message || e) });
    }
  }
  return blocks;
}

function flatObjects(value, out = []) {
  if (!value) return out;
  if (Array.isArray(value)) { value.forEach((v) => flatObjects(v, out)); return out; }
  if (typeof value === "object") {
    out.push(value);
    for (const v of Object.values(value)) flatObjects(v, out);
  }
  return out;
}

function hasFakeOfferFields(jsonLdBlocks) {
  // Disallow fake rating/review/offer fields. Allow truthful Offer-free Product/ItemList data.
  const forbiddenKeys = new Set(["aggregateRating", "review", "reviews", "offers", "price", "priceCurrency", "availability"]);
  for (const block of jsonLdBlocks) {
    if (!block.ok) continue;
    for (const obj of flatObjects(block.value)) {
      for (const key of Object.keys(obj)) {
        if (forbiddenKeys.has(key)) return { bad: true, key, type: obj["@type"] || "unknown" };
      }
    }
  }
  return { bad: false };
}

function checkFaqParity(html, jsonLdBlocks, pageName) {
  const faqBlocks = jsonLdBlocks.filter((b) => b.ok && b.value && b.value["@type"] === "FAQPage");
  if (faqBlocks.length === 0) return; // not required for all pages
  for (const block of faqBlocks) {
    const entities = Array.isArray(block.value.mainEntity) ? block.value.mainEntity : [];
    for (const q of entities) {
      const question = decode(q?.name || "");
      const answer = decode(q?.acceptedAnswer?.text || "");
      if (!question || !answer) { fail(`${pageName} FAQ JSON-LD missing question/answer text`); continue; }
      if (!html.includes(question)) {
        // allow HTML-escaped quote variants
        const esc = question.replace(/&/g, "&amp;");
        if (!html.includes(esc)) fail(`${pageName} FAQ question not found in visible HTML: ${question}`);
      }
      // answer parity: check a distinctive chunk
      const answerChunk = answer.slice(0, Math.min(80, answer.length));
      if (!html.includes(answerChunk) && !html.includes(answerChunk.replace(/&/g, "&amp;"))) {
        warn(`${pageName} FAQ answer text not found verbatim (may be formatted): ${question}`);
      }
    }
  }
}

async function checkPage(page) {
  const url = `${base}${page.path}`;
  let res, html;
  try {
    ({ res, text: html } = await fetchText(url));
  } catch (e) {
    fail(`${page.name} fetch failed (${url}): ${String(e.message || e)}`);
    return;
  }
  if (res.status !== 200) { fail(`${page.name} status ${res.status} (${url})`); return; }
  ok(`${page.name} status 200`);

  const title = match1(html, /<title>([^<]*)<\/title>/i);
  const desc = match1(html, /<meta\s+name="description"\s+content="([^"]*)"[^>]*>/i) || match1(html, /<meta\s+content="([^"]*)"\s+name="description"[^>]*>/i);
  const canonical = match1(html, /<link\s+rel="canonical"\s+href="([^"]*)"[^>]*>/i);
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1])).filter(Boolean);
  const robots = match1(html, /<meta\s+name="robots"\s+content="([^"]*)"[^>]*>/i);

  if (!title) fail(`${page.name} missing title`); else ok(`${page.name} title present`);
  if (!desc) fail(`${page.name} missing meta description`);
  else if (desc.length < 70 || desc.length > 170) warn(`${page.name} meta description length ${desc.length} (target ~120-155)`);
  else ok(`${page.name} meta description length ${desc.length}`);

  if (!canonical) fail(`${page.name} missing canonical`); else ok(`${page.name} canonical present`);
  if (h1s.length !== 1) fail(`${page.name} expected 1 H1, found ${h1s.length}`); else ok(`${page.name} has 1 H1`);

  if (page.path === "/404-test-not-real") {
    // not used
  }

  const jsonLd = extractJsonLd(html);
  let jsonOk = true;
  for (const block of jsonLd) {
    if (!block.ok) { jsonOk = false; fail(`${page.name} JSON-LD parse error: ${block.error}`); }
  }
  if (jsonLd.length === 0) warn(`${page.name} no JSON-LD blocks found`);
  else if (jsonOk) ok(`${page.name} JSON-LD parses (${jsonLd.length} blocks)`);

  const fake = hasFakeOfferFields(jsonLd);
  if (fake.bad) fail(`${page.name} JSON-LD contains forbidden field "${fake.key}" on ${fake.type}`);
  else ok(`${page.name} no fake rating/review/offer/price fields in JSON-LD`);

  if (page.expectFaqParity) checkFaqParity(html, jsonLd, page.name);

  // basic image alt check (ignore decorative empty alts? none expected; flag missing alt attributes on <img>)
  const imgs = [...html.matchAll(/<img\b([^>]*?)>/gi)];
  const missingAlt = imgs.filter((m) => !/\balt=/.test(m[1]));
  if (missingAlt.length > 0) fail(`${page.name} has ${missingAlt.length} <img> without alt attribute`);
  else ok(`${page.name} img alt attributes present (${imgs.length} imgs)`);

  // duplicate robots meta
  const robotsTags = [...html.matchAll(/<meta\s+[^>]*name="(robots|googlebot)"[^>]*>/gi)];
  const names = robotsTags.map((m) => m[1].toLowerCase());
  const dup = names.filter((n, i) => names.indexOf(n) !== i);
  if (dup.length) warn(`${page.name} duplicate robot meta tags: ${[...new Set(dup)].join(",")}`);

  if (/noindex/i.test(robots) && !page.allowNoindex) {
    // public pages should not be noindex
    fail(`${page.name} unexpectedly noindex`);
  }
}

async function check404() {
  const url = `${base}/this-page-should-not-exist-seo-check`;
  try {
    const { res, text } = await fetchText(url);
    if (res.status !== 404) fail(`404 page returned status ${res.status}`); else ok("404 page returns 404 status");
    const robots = match1(text, /<meta\s+name="robots"\s+content="([^"]*)"[^>]*>/i);
    if (!/noindex/i.test(robots)) fail("404 page missing noindex"); else ok("404 page is noindex");
    const h1s = [...text.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1])).filter(Boolean);
    if (h1s.length !== 1) fail(`404 page expected 1 H1, found ${h1s.length}`); else ok("404 page has 1 H1");
  } catch (e) {
    fail(`404 check failed: ${String(e.message || e)}`);
  }
}

async function checkRobotsAndSitemap() {
  for (const p of ["/robots.txt", "/sitemap.xml", "/llms.txt"]) {
    try {
      const { res, text } = await fetchText(`${base}${p}`);
      if (res.status !== 200) fail(`${p} returned ${res.status}`);
      else ok(`${p} returns 200 (${text.length} bytes)`);
      if (p === "/robots.txt" && !/Sitemap:/i.test(text)) fail("robots.txt missing Sitemap directive");
      if (p === "/sitemap.xml" && !/<urlset/i.test(text)) fail("sitemap.xml missing urlset");
      if (p === "/robots.txt" && /Disallow:\s*\/\s*$/m.test(text)) fail("robots.txt disallows all crawling");
    } catch (e) {
      fail(`${p} fetch failed: ${String(e.message || e)}`);
    }
  }
}

async function main() {
  console.log(`SEO check base URL: ${base}`);
  for (const page of pages) await checkPage(page);
  await check404();
  await checkRobotsAndSitemap();
  console.log(`\nSUMMARY passed=${"?"} warnings=${warns.length} failures=${failures.length}`);
  if (failures.length > 0) {
    console.log("Failures:");
    for (const f of failures) console.log(` - ${f}`);
    process.exit(1);
  }
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
