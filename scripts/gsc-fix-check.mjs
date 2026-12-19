#!/usr/bin/env node
/**
 * GSC fix sanity check against a running site.
 * Usage: node scripts/gsc-fix-check.mjs --base-url=http://localhost:3000
 */
const args = process.argv.slice(2);
const getArg = (name, fallback = "") => { const hit = args.find((a)=>a.startsWith(`${name}=`)); return hit ? hit.slice(name.length+1) : fallback; };
const base = (getArg("--base-url", process.env.SEO_CHECK_BASE_URL || "http://localhost:3000")).replace(/\/$/, "");

const fail = (m) => { console.error(`FAIL ${m}`); process.exitCode = 1; };
const ok = (m) => console.log(`PASS ${m}`);
const decode = (s="") => s.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/\s+/g," ").trim();
const match1 = (html,re) => { const m=html.match(re); return m ? decode(m[1]||"") : ""; };
const strip = (s="") => decode(s.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," "));

async function get(url){
  const res = await fetch(url, { redirect: "manual", headers: { "user-agent": "biozaz-gsc-fix-check/1.0" } });
  const text = await res.text();
  return { res, text };
}

async function main(){
  console.log(`GSC fix check base: ${base}`);
  const {res:smRes, text:sm} = await get(`${base}/sitemap.xml`);
  if (smRes.status !== 200) { fail(`sitemap.xml status ${smRes.status}`); process.exit(1); }
  const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  if (urls.length === 0) fail("sitemap has no URLs"); else ok(`sitemap has ${urls.length} URLs`);

  let checked = 0;
  for (const url of urls) {
    const path = url.replace("https://www.biozaz.com", "");
    const target = `${base}${path || "/"}`;
    let r, text;
    try { ({res:r, text} = await get(target)); } catch(e){ fail(`${path} fetch error ${e.message}`); continue; }
    if (r.status !== 200) { fail(`${path} status ${r.status} (expected 200, no redirect)`); continue; }
    const robots = match1(text, /<meta\s+name="robots"\s+content="([^"]*)"[^>]*>/i);
    if (/noindex/i.test(robots)) fail(`${path} has noindex but is in sitemap`);
    const canonical = match1(text, /<link\s+rel="canonical"\s+href="([^"]*)"[^>]*>/i);
    if (!canonical) fail(`${path} missing canonical`);
    else if (canonical !== url) fail(`${path} canonical mismatch: ${canonical} != ${url}`);
    const words = strip(text).split(/\s+/).filter(Boolean).length;
    if (words < 120) fail(`${path} low word count (${words})`);
    const h1s = [...text.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>strip(m[1])).filter(Boolean);
    if (h1s.length !== 1) fail(`${path} expected 1 H1, found ${h1s.length}`);
    checked++;
  }
  ok(`checked ${checked} sitemap URLs for 200/self-canonical/no-noindex/h1/word-count`);
  if (process.exitCode) { console.error("GSC fix check failed."); process.exit(process.exitCode); }
  console.log("GSC fix check passed.");
}
main().catch(e=>{ console.error(e); process.exit(1); });
