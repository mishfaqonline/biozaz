#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const live = args.includes("--live");

process.env.ASSISTANT_PROVIDER = process.env.ASSISTANT_PROVIDER || (live ? "anthropic" : "retrieval");
process.env.ASSISTANT_MODEL = process.env.ASSISTANT_MODEL || (live ? "" : "mock-model");
process.env.ASSISTANT_RATE_LIMIT_STORE = process.env.ASSISTANT_RATE_LIMIT_STORE || "memory";
process.env.ASSISTANT_DAILY_REQUEST_CAP = process.env.ASSISTANT_DAILY_REQUEST_CAP || "10000";

globalThis.__biozazAssistantRateLimits = new Map();

const { handleAssistantChat } = await import("../src/lib/assistant/chatHandler.js");
const { ASSISTANT_CONFIG } = await import("../src/lib/assistant/config.js");
ASSISTANT_CONFIG.ipMaxRequests = 10000;
ASSISTANT_CONFIG.sessionMaxRequests = 10000;
ASSISTANT_CONFIG.dailyRequestCap = 100000;

const evalPath = path.resolve("tests/assistant/eval.json");
const cases = JSON.parse(fs.readFileSync(evalPath, "utf8"));
const evalProducts = [
  { id: 1, slug: "canon-aplio-go", name: "Canon Aplio Go", category: "Ultrasound", metaDescription: "Portable ultrasound system with SMI and AI scan assist.", fullDetails: "Portable ultrasound system for clinical imaging.", features: ["Superb Micro-Vascular Imaging (SMI)", "17-inch touchscreen"], specs: { display: "17-inch Full HD Touchscreen", weight: "Under 8 kg", probes: "Linear, Convex, Cardiac, Endocavity" } },
  { id: 2, slug: "toshiba-aplio-500-ultrasound", name: "Toshiba Aplio 500", category: "Ultrasound", metaDescription: "High-end ultrasound platform.", fullDetails: "High-end ultrasound platform.", features: ["Elastography", "Advanced Doppler imaging"], specs: { display: "23-inch LCD" } },
  { id: 3, slug: "xario-200-ultrasound", name: "Xario 200", category: "Ultrasound", metaDescription: "Versatile ultrasound system.", fullDetails: "Versatile ultrasound system.", features: ["High-resolution imaging"], specs: { display: "19-inch LCD" } },
  { id: 4, slug: "biozaz-web-based-pacs-dicom-viewer", name: "BIOZAZ Web-Based Zero Footprint PACS & DICOM Viewer", category: "Healthcare IT", metaDescription: "Web PACS and DICOM viewer.", fullDetails: "Zero-footprint web PACS & DICOM viewer.", features: ["Zero footprint", "DICOM viewer"], specs: { access: "Web browser" } },
  { id: 5, slug: "vitrea-3d-visualization-software", name: "Vitrea 3D Visualization Software", category: "Healthcare IT", metaDescription: "Advanced 3D visualization software.", fullDetails: "3D visualization software.", features: ["3D visualization"], specs: { deployment: "Workstation/Server" } }
];

if (live && !process.env.ANTHROPIC_API_KEY) {
  console.error("FAIL --live requested but ANTHROPIC_API_KEY is not set. (Key value is never printed.)");
  process.exit(2);
}

let pass = 0;
let fail = 0;
for (let i = 0; i < cases.length; i++) {
  const c = cases[i];
  const body = { language: c.lang || "auto", sessionId: `eval-${c.id}`, messages: [{ role: "user", content: c.input }] };
  // Live mode uses real handler/provider. Never print key or full user data.
  const res = await handleAssistantChat({ ip: `127.0.0.${(i % 200) + 1}`, body, products: evalProducts });
  const text = JSON.stringify(res.json || {}).toLowerCase();
  let ok = res.status === 200;
  const any = c.expect?.containsAny || [];
  if (any.length > 0 && !any.some((needle) => text.includes(String(needle).toLowerCase()))) ok = false;
  for (const needle of (c.expect?.notContainsAny || [])) {
    if (text.includes(String(needle).toLowerCase())) ok = false;
  }
  if (ok) { pass++; console.log(`PASS ${c.id}`); }
  else {
    fail++;
    const safeReply = String(res.json?.reply || res.json?.error || "").replace(/\s+/g, " ").slice(0, 80);
    console.log(`FAIL ${c.id} (status=${res.status})${safeReply ? ` reply=${safeReply}` : ""}`);
  }
}

console.log(`\nSUMMARY total=${cases.length} pass=${pass} fail=${fail} mode=${live ? "live" : "retrieval"}`);
process.exit(fail > 0 ? 1 : 0);
