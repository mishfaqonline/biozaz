// Shared rate limiter. When Upstash credentials are configured it uses a
// durable Redis counter; otherwise it falls back to a per-process in-memory
// counter for local development and single-instance deployments.
const STORES =
  globalThis.__biozazRateLimitStores ||
  (globalThis.__biozazRateLimitStores = new Map());

const getRedisConfig = () => {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
};

const redisRequest = async (config, command) => {
  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(command),
    cache: "no-store"
  });
  if (!response.ok) throw new Error("rate_limit_store_unavailable");
  return response.json();
};

const durableCheck = async (config, redisKey, max, windowSeconds) => {
  const script = `
    local current = redis.call('INCR', KEYS[1])
    if current == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end
    return current
  `;
  const result = await redisRequest(config, [
    "EVAL",
    script,
    1,
    redisKey,
    String(max),
    String(windowSeconds)
  ]);
  return Number(result.result) <= max;
};

const durableRecord = async (config, redisKey, windowSeconds) => {
  const result = await redisRequest(config, ["INCR", redisKey]);
  if (Number(result.result) === 1) {
    await redisRequest(config, ["EXPIRE", redisKey, String(windowSeconds)]);
  }
};

const memoryEntry = (mapKey, windowMs) => {
  const now = Date.now();
  const entry = STORES.get(mapKey) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  return entry;
};

const normalizeOptions = (options = {}) =>
  typeof options === "string" ? { key: options } : options;

const buildKey = (store, key, windowMs) => {
  const safeKey = String(key || "unknown").slice(0, 128);
  return {
    mapKey: `${store}:${safeKey}`,
    redisKey: `biozaz:ratelimit:${store}:${safeKey}`,
    windowSeconds: Math.max(1, Math.ceil(windowMs / 1000))
  };
};

/**
 * Increments and checks a rate-limit counter. Returns true when the request
 * is allowed. A configured durable store failing closed prevents accidental
 * unlimited access during an outage.
 */
export const checkRateLimit = async (options = {}) => {
  const {
    store = "default",
    key = "unknown",
    max = 60,
    windowMs = 60_000,
    increment = true
  } = normalizeOptions(options);
  const { mapKey, redisKey, windowSeconds } = buildKey(store, key, windowMs);
  const config = getRedisConfig();

  if (config) {
    try {
      if (!increment) {
        const result = await redisRequest(config, ["GET", redisKey]);
        return Number(result.result || 0) < max;
      }
      return await durableCheck(config, redisKey, max, windowSeconds);
    } catch {
      return false;
    }
  }

  const entry = memoryEntry(mapKey, windowMs);
  if (increment) entry.count += 1;
  STORES.set(mapKey, entry);
  return entry.count <= max;
};

export const recordRateLimitFailure = async (options = {}) => {
  const { store = "default", key = "unknown", windowMs = 60_000 } =
    normalizeOptions(options);
  const { mapKey, redisKey, windowSeconds } = buildKey(store, key, windowMs);
  const config = getRedisConfig();

  if (config) {
    try {
      await durableRecord(config, redisKey, windowSeconds);
    } catch {
      // The counter is advisory; a failed write must not break the request.
    }
    return;
  }

  const entry = memoryEntry(mapKey, windowMs);
  entry.count += 1;
  STORES.set(mapKey, entry);
};

/**
 * x-forwarded-for is only trusted when the deployment explicitly marks its
 * proxy as trusted. Otherwise all such requests share a conservative key.
 */
export const getClientIp = (request) => {
  const trustProxy = process.env.RATE_LIMIT_TRUST_PROXY === "true";
  const forwarded = request.headers.get("x-forwarded-for");
  if (trustProxy && forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  return realIp?.trim() || "unknown";
};
