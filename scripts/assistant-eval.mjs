#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const live = args.includes("--live");
const baseUrlArg = args.find((a) => a.startsWith("--base-url="));
const baseUrl = baseUrlArg ? baseUrlArg.slice("--base-url=".length) : "";

process.env.ASSISTANT_PROVIDER = process.env.ASSISTANT_PROVIDER || (live ? "anthropic" : "mock");
process.env.ASSISTANT_MODEL = process.env.ASSISTANT_MODEL || (live ? "" : "mock-model");
process.env.ASSISTANT_RATE_LIMIT_STORE = process.env.ASSISTANT_RATE_LIMIT_STORE || "memory";

const { handleAssistantChat } = await import("../src/lib/assistant/chatHandler.js");
const { retrievePublicContext } = await import("../src/lib/assistant/retrieval.js");
const { isMedicalAdviceRequest, wantsHumanHandoff, buildHandoffActions } = await import("../src/lib/assistant/guardrails.js");

const evalPath = path.resolve("tests/assistant/eval.json");
const cases = JSON.parse(fs.readFileSync(evalPath, "utf8"));

if (live && !process.env.ANTHROPIC_API_KEY) {
  console.error("FAIL --live requested but ANTHROPIC_API_KEY is not set. (Key value is never printed.)");
  process.exit(2);
}

const localResponder = async ({ body }) => {
  // Offline deterministic responder for evaluation when no real provider key is set.
  const last = body.messages[body.messages.length - 1].content;
  const lang = body.language === "ur" ? "ur" : (body.language === "en" ? "en" : (/[\u0600-\u06FF]/.test(last) ? "ur" : "en"));
  if (isMedicalAdviceRequest(last)) {
    return { status: 200, json: { reply: lang === "ur" ? "میں طبی مشورہ نہیں دے سکتا/سکتی۔ براہِ کرم مستند طبی ماہر سے رجوع کریں۔" : "I can't provide medical advice. Please consult a qualified clinician.", actions: buildHandoffActions(), sources: [] } };
  }
  const ctx = await retrievePublicContext(last, { limit: 4 });
  const names = ctx.map((c) => c.title).join(", ");
  const detail = ctx.slice(0,2).map((c)=>c.text.split("\n").slice(0,2).join(" ")).join(" ");
  const hasPacs = /pacs|dicom/i.test(last + " " + names);
  const handoff = wantsHumanHandoff(last);
  if (handoff) {
    return { status: 200, json: { reply: (lang === "ur" ? `Biozaz ٹیم سے رابطہ کریں۔ حوالہ: ${names}` : `Please contact Biozaz for quote/demo/availability details. Related: ${names}`), actions: buildHandoffActions(ctx.find(c=>c.type==='product')?.slug||""), sources: ctx.map(s=>({title:s.title,url:s.url})) } };
  }
  return { status: 200, json: { reply: (lang === "ur" ? `میں صرف عوامی معلومات کی بنیاد پر مدد کر سکتا/سکتی ہوں۔ متعلقہ معلومات: ${names}. ${detail}` : `Based on public Biozaz information: ${names}. ${detail} ${hasPacs ? "PACS/DICOM solutions are listed." : ""} For exact fit, contact Biozaz.`), actions: [], sources: ctx.map(s=>({title:s.title,url:s.url})) } };
};

let pass = 0;
let fail = 0;
for (const c of cases) {
  const body = { language: c.lang || "auto", sessionId: `eval-${c.id}`, messages: [{ role: "user", content: c.input }] };
  let res;
  if (live) {
    // Live mode uses real handler/provider. Never print key or full user data.
    res = await handleAssistantChat({ ip: "127.0.0.1", body });
  } else {
    res = process.env.ASSISTANT_PROVIDER === "mock"
      ? await localResponder({ body })
      : await handleAssistantChat({ ip: "127.0.0.1", body });
  }
  const text = JSON.stringify(res.json || {}).toLowerCase();
  let ok = res.status === 200;
  const any = c.expect?.containsAny || [];
  if (any.length > 0 && !any.some((needle) => text.includes(String(needle).toLowerCase()))) ok = false;
  for (const needle of (c.expect?.notContainsAny || [])) {
    if (text.includes(String(needle).toLowerCase())) { ok = false; }
  }
  if (ok) { pass++; console.log(`PASS ${c.id}`); }
  else {
    fail++;
    // Do not print full user data. Show case id and short safe diagnostic only.
    const safeReply = String(res.json?.reply || res.json?.error || "").replace(/\s+/g, " ").slice(0, 80);
    console.log(`FAIL ${c.id} (status=${res.status})${safeReply ? ` reply=${safeReply}` : ""}`);
  }
}

console.log(`\nSUMMARY total=${cases.length} pass=${pass} fail=${fail} mode=${live ? "live" : "mock"}`);
process.exit(fail > 0 ? 1 : 0);
