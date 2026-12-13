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

export const getAssistantProvider = () => {
  if (ASSISTANT_CONFIG.provider === "mock") return createMockProvider();
  return createAnthropicProvider();
};
