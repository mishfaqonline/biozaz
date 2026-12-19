#!/usr/bin/env node
/**
 * Submit sitemap URLs to IndexNow (Bing/Copilot/Yandex ecosystem).
 * Usage:
 *   INDEXNOW_KEY=biozaz-indexnow-2026-key-7f3c9a2b4d1e node scripts/indexnow.mjs
 * Optional: INDEXNOW_HOST=www.biozaz.com INDEXNOW_SITEMAP=https://www.biozaz.com/sitemap.xml
 */
const key = process.env.INDEXNOW_KEY || "biozaz-indexnow-2026-key-7f3c9a2b4d1e";
const host = process.env.INDEXNOW_HOST || "www.biozaz.com";
const sitemapUrl = process.env.INDEXNOW_SITEMAP || `https://${host}/sitemap.xml`;

async function main() {
  const sm = await (await fetch(sitemapUrl)).text();
  const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (urls.length === 0) throw new Error("No URLs found in sitemap");
  const body = { host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls.slice(0, 10000) };
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body)
  });
  console.log(`IndexNow status: ${res.status}`);
  console.log(`Submitted ${body.urlList.length} URLs from ${sitemapUrl}`);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error(text);
    process.exit(1);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
