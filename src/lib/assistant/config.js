export const ASSISTANT_CONFIG = {
  maxMessages: 12,
  maxMessageChars: 1200,
  maxTotalChars: 6000,
  maxOutputTokens: Number(process.env.ASSISTANT_MAX_OUTPUT_TOKENS || 500),
  requestTimeoutMs: Number(process.env.ASSISTANT_TIMEOUT_MS || 15000),
  dailyRequestCap: Number(process.env.ASSISTANT_DAILY_REQUEST_CAP || 500),
  model: process.env.ASSISTANT_MODEL || "",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
  provider: process.env.ASSISTANT_PROVIDER || "anthropic",
  // Rate limits (best-effort, fail closed when shared store missing/unavailable)
  ipWindowMs: 10 * 60 * 1000,
  ipMaxRequests: 20,
  sessionWindowMs: 10 * 60 * 1000,
  sessionMaxRequests: 20
};

export const isAssistantConfigured = () =>
  ASSISTANT_CONFIG.provider === "mock" || Boolean(ASSISTANT_CONFIG.anthropicApiKey && ASSISTANT_CONFIG.model);

export const ALLOWED_LANGUAGES = new Set(["en", "ur", "auto"]);
