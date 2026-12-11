import { createSupabaseServiceClient } from "./supabase/server";
import { hashIdentifier } from "./authRateLimit";

const safeMeta = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (["password", "token", "access_token", "refresh_token", "email", "ip"].includes(k)) continue;
    out[k] = typeof v === "string" ? v.slice(0, 200) : v;
  }
  return out;
};

export const logAuthEvent = async ({ eventType, scope, identifier, ip, path, userAgent, metadata = {} }) => {
  const supabase = createSupabaseServiceClient();
  if (!supabase) return;
  try {
    await supabase.from("auth_audit_logs").insert({
      event_type: String(eventType || "unknown").slice(0, 80),
      scope: String(scope || "auth").slice(0, 80),
      identifier_hash: hashIdentifier(identifier || ""),
      ip_hash: hashIdentifier(ip || ""),
      path: String(path || "").slice(0, 200),
      user_agent: String(userAgent || "").slice(0, 300),
      metadata: safeMeta(metadata)
    });
  } catch {
    // Never block auth flow on logging failure.
  }
};
