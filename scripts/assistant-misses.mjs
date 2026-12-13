#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

process.env.ASSISTANT_PROVIDER = "retrieval";
process.env.ASSISTANT_RATE_LIMIT_STORE = "memory";
process.env.ASSISTANT_DAILY_REQUEST_CAP = "100000";
globalThis.__biozazAssistantRateLimits = new Map();

const args = process.argv.slice(2);
const fileArg = args.find((a) => !a.startsWith("--"));
const outArg = args.find((a) => a.startsWith("--out="));
const outPath = outArg ? outArg.slice("--out=".length) : "";

if (!fileArg) {
  console.error("Usage: node scripts/assistant-misses.mjs <questions.txt> [--out=misses.json]");
  process.exit(2);
}

const inputPath = path.resolve(fileArg);
const lines = fs.readFileSync(inputPath, "utf8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"));

const { handleAssistantChat } = await import("../src/lib/assistant/chatHandler.js");
const { ASSISTANT_CONFIG } = await import("../src/lib/assistant/config.js");
ASSISTANT_CONFIG.ipMaxRequests = 100000;
ASSISTANT_CONFIG.sessionMaxRequests = 100000;
ASSISTANT_CONFIG.dailyRequestCap = 100000;

const misses = [];
let total = 0;
for (let i = 0; i < lines.length; i++) {
  const question = lines[i];
  total++;
  const res = await handleAssistantChat({
    ip: `127.0.0.${(i % 200) + 1}`,
    body: { language: "auto", sessionId: `miss-${i}`, messages: [{ role: "user", content: question }] }
  });
  const intent = res.json?.meta?.intent || "unknown";
  const suggestions = Array.isArray(res.json?.suggestions) ? res.json.suggestions : [];
  const lowConfidence = suggestions.length > 0 && (intent === "out_of_scope" || /not fully sure|یقین نہیں/i.test(String(res.json?.reply || "")));
  const isMiss = intent === "out_of_scope" || lowConfidence;
  if (isMiss) {
    misses.push({ question, intent, status: res.status });
    console.log(`MISS\t${intent}\t${question}`);
  } else {
    console.log(`OK\t${intent}\t${question}`);
  }
}

const summary = { total, misses: misses.length, ok: total - misses.length };
console.log(`\nSUMMARY total=${summary.total} ok=${summary.ok} misses=${summary.misses}`);
if (outPath) {
  fs.writeFileSync(path.resolve(outPath), JSON.stringify({ summary, misses }, null, 2));
  console.log(`Wrote ${outPath}`);
}
process.exit(0);
