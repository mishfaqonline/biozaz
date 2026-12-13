import { createSupabaseServiceClient } from "../supabase/server.js";
import { hashIdentifier } from "../authRateLimit.js";
import { ASSISTANT_CONFIG, isAssistantConfigured } from "./config.js";
import {
  validateChatRequest,
  isMedicalAdviceRequest,
  wantsHumanHandoff,
  sanitizeAssistantLinks,
  buildHandoffActions,
  sanitizeText
} from "./guardrails.js";
import { retrievePublicContext, formatContextForPrompt } from "./retrieval.js";
import { getAssistantProvider } from "./provider.js";
import { answerFromPublicData } from "./retrievalAnswer.js";

const memory = globalThis.__biozazAssistantRateLimits || (globalThis.__biozazAssistantRateLimits = new Map());
const memGet = (key, windowMs) => {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.windowStart + windowMs <= now) {
    const fresh = { windowStart: now, count: 0 };
    memory.set(key, fresh);
    return fresh;
  }
  return entry;
};

const upsertLimit = async ({ scope, keyHash, windowMs, max }) => {
  // Default is fail-closed when shared store is unavailable.
  // Memory mode is for local automated tests only; never use in production.
  const storeMode = process.env.ASSISTANT_RATE_LIMIT_STORE || "db_fail_closed";
  if (storeMode === "memory") {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, failClosed: true, retryAfter: 60 };
    }
    const key = `${scope}:${keyHash}`;
    const entry = memGet(key, windowMs);
    entry.count += 1;
    memory.set(key, entry);
    if (entry.count > max) return { ok: false, failClosed: false, retryAfter: Math.ceil(windowMs / 1000) };
    return { ok: true, failClosed: false, retryAfter: 0, count: entry.count };
  }

  // Shared DB store (Supabase/Postgres) via existing auth_rate_limits table + RPC.
  // Used for per-IP, per-session, and daily global caps.
  const supabase = createSupabaseServiceClient();
  if (!supabase) return { ok: false, failClosed: true, retryAfter: 60 };
  const { data, error } = await supabase.rpc("check_and_record_login_attempt", {
    p_scope: scope,
    p_key_hash: keyHash,
    p_window_seconds: Math.max(1, Math.ceil(windowMs / 1000)),
    p_block_seconds: 0,
    p_increment: true
  });
  if (error || !Array.isArray(data) || !data[0]) {
    return { ok: false, failClosed: true, retryAfter: 60 };
  }
  const count = Number(data[0].attempt_count || 0);
  if (count > max) return { ok: false, failClosed: false, retryAfter: Math.ceil(windowMs / 1000) };
  return { ok: true, failClosed: false, retryAfter: 0, count };
};

const memoryLimit = ({ scope, key, windowMs, max }) => {
  try {
    const entry = memGet(`${scope}:${key}`, windowMs);
    entry.count += 1;
    memory.set(`${scope}:${key}`, entry);
    if (entry.count > max) return { ok: false, failClosed: false, retryAfter: Math.ceil(windowMs / 1000) };
    return { ok: true, failClosed: false, retryAfter: 0, count: entry.count };
  } catch {
    // Retrieval limiter fails open on any store error.
    return { ok: true, failClosed: false, retryAfter: 0, degraded: true };
  }
};

export const checkRetrievalRateLimits = async ({ ip, sessionId }) => {
  // No DB calls. Lightweight in-memory per-IP/session only.
  const ipKey = String(ip || "unknown").slice(0, 120);
  const sessionKey = String(sessionId || "no-session").slice(0, 80);
  const ipLimit = memoryLimit({ scope: "assistant:retrieval:ip", key: ipKey, windowMs: ASSISTANT_CONFIG.ipWindowMs, max: ASSISTANT_CONFIG.ipMaxRequests });
  const sessionLimit = memoryLimit({ scope: "assistant:retrieval:session", key: sessionKey, windowMs: ASSISTANT_CONFIG.sessionWindowMs, max: ASSISTANT_CONFIG.sessionMaxRequests });
  const blocked = [ipLimit, sessionLimit].find((r) => !r.ok);
  if (blocked) return { ok: false, status: 429, retryAfter: blocked.retryAfter || 60, reason: "rate_limited" };
  return { ok: true, mode: "memory" };
};

export const checkRateLimits = async ({ ip, sessionId }) => {
  const ipHash = hashIdentifier(ip || "unknown") || "noip";
  const sessionHash = hashIdentifier(sessionId || "no-session") || "nosession";
  const dayKey = hashIdentifier(new Date().toISOString().slice(0, 10)) || "day";

  const [ipLimit, sessionLimit, daily] = await Promise.all([
    upsertLimit({ scope: "assistant:ip", keyHash: ipHash, windowMs: ASSISTANT_CONFIG.ipWindowMs, max: ASSISTANT_CONFIG.ipMaxRequests }),
    upsertLimit({ scope: "assistant:session", keyHash: sessionHash, windowMs: ASSISTANT_CONFIG.sessionWindowMs, max: ASSISTANT_CONFIG.sessionMaxRequests }),
    upsertLimit({ scope: "assistant:daily", keyHash: dayKey, windowMs: 24 * 60 * 60 * 1000, max: ASSISTANT_CONFIG.dailyRequestCap })
  ]);

  const anyFailClosed = [ipLimit, sessionLimit, daily].some((r) => r.failClosed);
  if (anyFailClosed) return { ok: false, status: 503, retryAfter: 60, reason: "rate_limit_store_unavailable" };

  const blocked = [ipLimit, sessionLimit, daily].find((r) => !r.ok);
  if (blocked) return { ok: false, status: 429, retryAfter: blocked.retryAfter || 60, reason: "rate_limited" };

  return { ok: true, mode: "db" };
};

const medicalRefusal = (language) => {
  if (language === "ur") {
    return "میں طبی مشورہ، تشخیص یا علاج کی ہدایت نہیں دے سکتا/سکتی۔ براہِ کرم کسی مستند طبی ماہر سے رجوع کریں۔ اگر آپ کو Biozaz مصنوعات، کوٹیشن یا ڈیمو کے بارے میں معلومات چاہیے تو میں مدد کر سکتا/سکتی ہوں۔";
  }
  return "I can't provide medical advice, diagnosis, or treatment guidance. Please consult a qualified clinician for medical concerns. I can help with Biozaz product information, quotations, and demos.";
};

export const handleAssistantChat = async ({ body, ip, sessionIdHeader, products }) => {
  const validation = validateChatRequest(body);
  if (!validation.ok) return { status: 400, json: { error: "Invalid request.", details: validation.errors } };

  const sessionId = sanitizeText(body?.sessionId || sessionIdHeader || "", 80);
  // Provider-specific rate limiting:
  // - retrieval (default): in-memory per-IP/session only; fails open on store error; never calls DB.
  // - anthropic/ollama: shared DB limiter + daily cap; fail-closed when store unavailable.
  const usesDbLimiter = ["anthropic", "ollama"].includes(ASSISTANT_CONFIG.provider);
  const rate = usesDbLimiter
    ? await checkRateLimits({ ip, sessionId })
    : await checkRetrievalRateLimits({ ip, sessionId });
  if (!rate.ok) {
    return {
      status: rate.status,
      headers: { "Retry-After": String(rate.retryAfter || 60) },
      json: { error: rate.reason === "rate_limited" ? "Too many requests. Please try again later." : "Assistant is temporarily unavailable. Please try again later." }
    };
  }

  const { messages, language } = validation.value;
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";

  if (isMedicalAdviceRequest(lastUser)) {
    return { status: 200, json: { reply: medicalRefusal(language), actions: buildHandoffActions(), language, sources: [] } };
  }

  const context = await retrievePublicContext(lastUser, { limit: 4, products });
  const actions = wantsHumanHandoff(lastUser)
    ? buildHandoffActions(context.find((s) => s.type === "product")?.slug || "")
    : [];

  // Default: retrieval provider (no API key, no external LLM).
  if (ASSISTANT_CONFIG.provider === "retrieval" || !isAssistantConfigured()) {
    const result = await answerFromPublicData({ messages, language, products });
    return {
      status: 200,
      json: {
        reply: sanitizeAssistantLinks(result.reply || ""),
        actions: Array.isArray(result.actions) ? result.actions : actions,
        sources: Array.isArray(result.sources) ? result.sources : context.map((s) => ({ title: s.title, url: s.url })),
        suggestions: Array.isArray(result.suggestions) ? result.suggestions : [],
        language,
        meta: { provider: "retrieval", intent: result.intent || null }
      }
    };
  }

  try {
    const provider = getAssistantProvider();
    const contextText = formatContextForPrompt(context);
    const result = await provider.generate({ messages, contextText, language });
    const reply = sanitizeAssistantLinks(result.text || "");
    return {
      status: 200,
      json: { reply, actions, language, sources: context.map((s) => ({ title: s.title, url: s.url })), suggestions: [], meta: { model: result.model || null } }
    };
  } catch {
    // Fail safe to retrieval answer (no provider details leaked)
    const fallback = await answerFromPublicData({ messages, language, products });
    return {
      status: 200,
      json: {
        reply: sanitizeAssistantLinks(fallback.reply || ""),
        actions: Array.isArray(fallback.actions) && fallback.actions.length ? fallback.actions : buildHandoffActions(context.find((s) => s.type === "product")?.slug || ""),
        sources: Array.isArray(fallback.sources) ? fallback.sources : [],
        suggestions: Array.isArray(fallback.suggestions) ? fallback.suggestions : [],
        language,
        meta: { provider: "retrieval_fallback" }
      }
    };
  }
};