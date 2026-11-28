import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/server";
import { checkRateLimit } from "../../../../lib/rateLimit";

const getCronSecret = (request) => {
  const header = request.headers.get("x-cron-secret");
  if (header) return header;
  const auth = request.headers.get("authorization") || "";
  return auth.replace("Bearer ", "");
};

const secretsMatch = (provided, expected) => {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
};

const getClientIp = (request) =>
  (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim() || "unknown";

const getNotificationSettings = async (supabase, userId) => {
  if (!userId) return { in_app: true, email: false };
  const { data } = await supabase
    .from("notification_settings")
    .select("in_app, email")
    .eq("user_id", userId)
    .maybeSingle();
  return data || { in_app: true, email: false };
};

export async function POST(request) {
  const ip = getClientIp(request);
  if (!checkRateLimit({ store: "cron:warranty", key: ip, max: 10, windowMs: 60_000 })) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  // Fail closed: an unset CRON_SECRET must never leave this endpoint open.
  const expected = process.env.CRON_SECRET;
  if (!expected) {
    return NextResponse.json(
      { error: "Cron endpoint is not configured. Set CRON_SECRET in the deploy environment." },
      { status: 503 }
    );
  }
  if (!secretsMatch(getCronSecret(request), expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }

  const now = new Date();
  const reminderDate = new Date(now);
  reminderDate.setDate(reminderDate.getDate() + 30);
  const nowIso = now.toISOString();
  const reminderIso = reminderDate.toISOString();

  const { data, error } = await supabase
    .from("warranties")
    .select("id, client_id, product_name, warranty_end, reminder_sent_at, clients (email, name)")
    .is("reminder_sent_at", null)
    .not("warranty_end", "is", null)
    .gte("warranty_end", nowIso)
    .lte("warranty_end", reminderIso);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let sent = 0;
  for (const warranty of data || []) {
    const client = warranty.clients;
    if (!client?.email) continue;
    const settings = await getNotificationSettings(supabase, warranty.client_id);
    if (settings.in_app) {
      await supabase.from("notifications").insert({
        user_id: warranty.client_id,
        title: "Warranty Ending Soon",
        message: `${warranty.product_name} ends on ${warranty.warranty_end}.`,
        link: "/client/warranty",
        type: "warning"
      });
    }
    await supabase
      .from("warranties")
      .update({ reminder_sent_at: nowIso })
      .eq("id", warranty.id);
    sent += 1;
  }

  return NextResponse.json({ success: true, sent });
}
