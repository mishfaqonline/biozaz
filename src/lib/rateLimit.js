// Small shared in-memory limiter for server routes.
// Note: this is per process/instance. A durable store is planned as a later improvement.
const STORES = globalThis.__biozazRateLimitStores ||
  (globalThis.__biozazRateLimitStores = new Map());

export const checkRateLimit = ({
  store = "default",
  key = "unknown",
  max = 60,
  windowMs = 60_000
}) => {
  const mapKey = `${store}:${key}`;
  const now = Date.now();
  const entry = STORES.get(mapKey) || { count: 0, resetAt: now + windowMs };

  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }

  entry.count += 1;
  STORES.set(mapKey, entry);
  return entry.count <= max;
};
