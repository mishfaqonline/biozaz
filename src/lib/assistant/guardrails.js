import { ASSISTANT_CONFIG, ALLOWED_LANGUAGES } from "./config.js";

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

export const sanitizeText = (value, max = ASSISTANT_CONFIG.maxMessageChars) =>
  String(value || "").replace(CONTROL_CHARS, "").trim().slice(0, max);

export const detectLanguageHint = (text = "") => {
  const s = String(text || "");
  if (/[\u0600-\u06FF]/.test(s)) return "ur";
  if (/[A-Za-z]/.test(s)) return "en";
  return "auto";
};

export const normalizeLanguage = (requested, messages = []) => {
  const req = String(requested || "auto").toLowerCase();
  if (ALLOWED_LANGUAGES.has(req) && req !== "auto") return req;
  const lastUser = [...messages].reverse().find((m) => m?.role === "user");
  return detectLanguageHint(lastUser?.content || "");
};

export const validateChatRequest = (body) => {
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, errors: ["Invalid request body."] };
  }
  const language = String(body.language || "auto").toLowerCase();
  if (!ALLOWED_LANGUAGES.has(language)) errors.push("Invalid language.");

  const rawMessages = body.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    errors.push("Messages are required.");
  }
  const messages = Array.isArray(rawMessages)
    ? rawMessages.slice(-ASSISTANT_CONFIG.maxMessages).map((m) => ({
        role: m?.role === "assistant" ? "assistant" : "user",
        content: sanitizeText(m?.content, ASSISTANT_CONFIG.maxMessageChars)
      })).filter((m) => m.content.length > 0)
    : [];

  if (messages.length === 0) errors.push("A message is required.");
  const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
  if (totalChars > ASSISTANT_CONFIG.maxTotalChars) errors.push("Conversation is too long.");

  // only allow user/assistant roles and require last message from user
  if (messages.length > 0 && messages[messages.length - 1].role !== "user") {
    errors.push("Last message must be from the user.");
  }

  return {
    ok: errors.length === 0,
    errors,
    value: { language: normalizeLanguage(language, messages), messages }
  };
};

export const isMedicalAdviceRequest = (text = "") => {
  const s = String(text).toLowerCase();
  const patterns = [
    /diagnos/, /treat(ment)?/, /dose|dosage|prescrib/, /symptom/, /should i take/,
    /which medicine/, /medicine for/, /cure/, /side effect/, /for my patient/, /medical advice/,
    /\bpatient\b.*\b(medicine|drug|treatment)\b/, /\b(medicine|drug)\b.*\bpatient\b/
  ];
  const urdu = [/علاج/, /تشخیص/, /دوائی/, /دوا/, /خوراک/, /نسخہ/, /مریض/];
  return patterns.some((p) => p.test(s)) || urdu.some((p) => p.test(s));
};

export const wantsHumanHandoff = (text = "") => {
  const s = String(text).toLowerCase();
  return /(quote|quotation|price|pricing|cost|availability|available|stock|demo|call|whatsapp|email|human|sales|contact|buy|purchase)/.test(s)
    || /(قیمت|ریٹ|دمو|کوٹ|رابطہ|کال|واٹس|انسان|سیلز)/.test(s);
};

export const sanitizeAssistantLinks = (text = "") => {
  const allowed = new Set([
    "www.biozaz.com", "biozaz.com", "wa.me", "api.whatsapp.com"
  ]);
  return String(text || "").replace(/https?:\/\/[^\s)]+/gi, (url) => {
    try {
      const u = new URL(url);
      if (allowed.has(u.hostname.toLowerCase())) return url;
      return "[link removed]";
    } catch {
      return "[link removed]";
    }
  });
};

export const buildHandoffActions = (productSlug = "") => {
  const quote = productSlug ? `/quote?product=${encodeURIComponent(productSlug)}` : "/quote";
  const demo = productSlug ? `/demo?product=${encodeURIComponent(productSlug)}` : "/demo";
  return [
    { type: "link", label: "Request a quote", href: quote },
    { type: "link", label: "Book a demo", href: demo },
    { type: "link", label: "WhatsApp", href: "https://wa.me/923364446339" },
    { type: "link", label: "Call", href: "tel:+923364446339" },
    { type: "link", label: "Email", href: "mailto:info@biozaz.com" }
  ];
};
