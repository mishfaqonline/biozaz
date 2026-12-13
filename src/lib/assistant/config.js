const requestedProvider = (process.env.ASSISTANT_PROVIDER || "").trim().toLowerCase();
const hasAnthropicKey = Boolean(process.env.ANTHROPIC_API_KEY);
const defaultProvider = requestedProvider || (hasAnthropicKey ? "anthropic" : "retrieval");

export const ASSISTANT_CONFIG = {
  maxMessages: 12,
  maxMessageChars: 1200,
  maxTotalChars: 6000,
  maxOutputTokens: Number(process.env.ASSISTANT_MAX_OUTPUT_TOKENS || 500),
  requestTimeoutMs: Number(process.env.ASSISTANT_TIMEOUT_MS || 15000),
  dailyRequestCap: Number(process.env.ASSISTANT_DAILY_REQUEST_CAP || 500),
  model: process.env.ASSISTANT_MODEL || "",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
  llmBaseUrl: process.env.ASSISTANT_LLM_BASE_URL || "",
  provider: defaultProvider,
  // Rate limits (best-effort, fail closed when shared store missing/unavailable)
  ipWindowMs: 10 * 60 * 1000,
  ipMaxRequests: 20,
  sessionWindowMs: 10 * 60 * 1000,
  sessionMaxRequests: 20
};

export const isAssistantConfigured = () => {
  if (ASSISTANT_CONFIG.provider === "retrieval") return true;
  if (ASSISTANT_CONFIG.provider === "mock") return true;
  if (ASSISTANT_CONFIG.provider === "ollama") return Boolean(ASSISTANT_CONFIG.llmBaseUrl && ASSISTANT_CONFIG.model);
  return Boolean(ASSISTANT_CONFIG.anthropicApiKey && ASSISTANT_CONFIG.model);
};

export const ALLOWED_LANGUAGES = new Set(["en", "ur", "auto"]);
