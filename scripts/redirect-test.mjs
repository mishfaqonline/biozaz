#!/usr/bin/env node
// Redirect/legacy URL sanity check (static). Run live checks separately with curl if needed.
import fs from "node:fs";

const legacy = JSON.parse(fs.readFileSync(new URL("./legacy-urls.json", import.meta.url), "utf8"));
let bad = 0;
for (const r of legacy) {
  if (!r.source || !r.destination) { console.error("FAIL missing source/destination", r); bad++; }
  if (!r.source.startsWith("/")) { console.error("FAIL source must start with /", r); bad++; }
  if (r.permanent !== true) { console.error("FAIL redirect should be permanent", r); bad++; }
  if (r.source === r.destination) { console.error("FAIL self redirect", r); bad++; }
}
const sources = new Set();
for (const r of legacy) { if (sources.has(r.source)) { console.error("FAIL duplicate", r.source); bad++; } sources.add(r.source); }
if (bad) process.exit(1);
console.log(`PASS redirect-test: ${legacy.length} legacy redirects validated.`);
console.log("Manual/live checks: http://biozaz.com/ -> https://www.biozaz.com/ (301/308), https://biozaz.com/ -> https://www.biozaz.com/, trailing slash + ?utm_source=x redirect.");
