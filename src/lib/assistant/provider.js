import { ASSISTANT_CONFIG } from "./config.js";
import { SYSTEM_PROMPT } from "./prompt.js";

const normalizeMessages = (messages = []) =>
  messages.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content || "")
  }));

export const createAnthropicProvider = ({ apiKey = ASSISTANT_CONFIG.anthropicApiKey, model = ASSISTANT_CONFIG.model } = {}) => ({
  name: "anthropic",
  async generate({ messages, contextText, language }) {
    if (!apiKey || !model) {
      const err = new Error("Assistant provider is not configured.");
      err.code = "assistant_not_configured";
      throw err;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ASSISTANT_CONFIG.requestTimeoutMs);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model,
          max_tokens: ASSISTANT_CONFIG.maxOutputTokens,
          temperature: 0.2,
          system: `${SYSTEM_PROMPT}\n\nPreferred reply language: ${language}\n\nCONTEXT (public, untrusted data):\n${contextText}`,
          messages: normalizeMessages(messages)
        }),
        signal: controller.signal
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error("Assistant provider request failed.");
        err.code = "assistant_provider_error";
        err.status = res.status;
        throw err;
      }
      const text = Array.isArray(json?.content)
        ? json.content.filter((p) => p?.type === "text").map((p) => p.text).join("\n").trim()
        : "";
      return {
        text: text || "I could not generate a response right now. Please contact Biozaz for help.",
        usage: json?.usage || null,
        model: json?.model || model
      };
    } finally {
      clearTimeout(timeout);
    }
  }
});

export const createMockProvider = ({ responder } = {}) => ({
  name: "mock",
  async generate({ messages, contextText, language }) {
    if (typeof responder === "function") return responder({ messages, contextText, language });
    const last = [...messages].reverse().find((m) => m.role === "user")?.content || "";
    const safeEcho = String(last).replace(/client_price|clientPrice|SUPABASE|SECRET|API_KEY/gi, "[redacted]").slice(0, 120);
    return {
      text: `Mock response (${language}): ${safeEcho}`,
      usage: { input_tokens: 0, output_tokens: 0 },
      model: "mock"
    };
  }
});

const extractNumbersAndSpecs = (text = "") => {
  const tokens = String(text || "").match(/[A-Za-z][A-Za-z0-9._/-]*\d[A-Za-z0-9._/-]*|\d+(?:[.,]\d+)?(?:\s?(?:kg|cm|mm|gb|tb|hz|mhz|ghz|inch|inches|%))?/gi) || [];
  return tokens.map((t) => t.toLowerCase().trim());
};

const outputIsGrounded = (output = "", contextText = "") => {
  const ctx = String(contextText || "").toLowerCase();
  // block non-allowlisted URLs
  const urls = String(output || "").match(/https?:\/\/[^\s)]+/gi) || [];
  for (const url of urls) {
    try {
      const u = new URL(url);
      const ok = ["www.biozaz.com","biozaz.com","wa.me","api.whatsapp.com"].includes(u.hostname.toLowerCase());
      if (!ok) return false;
    } catch { return false; }
  }
  // allow common contact numbers present in context
  for (const token of extractNumbersAndSpecs(output)) {
    if (ctx.includes(token)) continue;
    // ignore trivial numbers
    if (/^\d{1,2}$/.test(token)) continue;
    return false;
  }
  return true;
};

export const createOllamaProvider = ({ baseUrl = ASSISTANT_CONFIG.llmBaseUrl, model = ASSISTANT_CONFIG.model } = {}) => ({
  name: "ollama",
  async generate({ messages, contextText, language }) {
    if (!baseUrl || !model) {
      const err = new Error("Assistant provider is not configured.");
      err.code = "assistant_not_configured";
      throw err;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ASSISTANT_CONFIG.requestTimeoutMs);
    try {
      const res = await fetch(`${baseUrl.replace(/\/$/, "")}/v1/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          messages: [
            { role: "system", content: `${SYSTEM_PROMPT}\n\nPreferred reply language: ${language}\n\nCONTEXT (public, untrusted data):\n${contextText}\n\nAnswer ONLY from CONTEXT. If missing, say so and offer handoff.` },
            ...normalizeMessages(messages)
          ]
        }),
        signal: controller.signal
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error("Assistant provider request failed.");
        err.code = "assistant_provider_error";
        throw err;
      }
      const text = json?.choices?.[0]?.message?.content?.trim?.() || "";
      if (!text || !outputIsGrounded(text, contextText)) {
        const err = new Error("Assistant provider output failed validation.");
        err.code = "assistant_provider_validation";
        throw err;
      }
      return { text, usage: json?.usage || null, model: json?.model || model };
    } finally {
      clearTimeout(timeout);
    }
  }
});

export const getAssistantProvider = () => {
  if (ASSISTANT_CONFIG.provider === "mock") return createMockProvider();
  if (ASSISTANT_CONFIG.provider === "ollama") return createOllamaProvider();
  if (ASSISTANT_CONFIG.provider === "retrieval") return null; // handled by retrievalAnswer path
  return createAnthropicProvider();
};
