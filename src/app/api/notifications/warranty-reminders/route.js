import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { serverError } from "../../../../lib/apiErrors";
import { createSupabaseServiceClient } from "../../../../lib/supabase/server";
import { checkRateLimit, getClientIp } from "../../../../lib/rateLimit";
import { deliverWarrantyReminder } from "../../../../lib/supportWarranty";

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
  if (!(await checkRateLimit({ store: "cron:warranty", key: ip, max: 10, windowMs: 60_000 }))) {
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
    .select("id, client_id, product_name, warranty_end, reminder_sent_at")
    .is("reminder_sent_at", null)
    .not("warranty_end", "is", null)
    .gte("warranty_end", nowIso)
    .lte("warranty_end", reminderIso);

  if (error) return serverError(error, "warranty-reminders");

  const counts = { sent: 0, duplicates: 0, skipped: 0, failed: 0 };

  for (const warranty of data || []) {
    const settings = await getNotificationSettings(supabase, warranty.client_id);
    const result = await deliverWarrantyReminder({
      supabase,
      warranty,
      settings,
      nowIso
    });
    if (result.status === "sent") counts.sent += 1;
    else if (result.status === "duplicate") counts.duplicates += 1;
    else if (result.status === "skipped") counts.skipped += 1;
    else counts.failed += 1;
  }

  // Counts distinguish in-app notification delivery from email, which is not
  // implemented. A reminder is only counted as sent after the notification
  // exists and reminder_sent_at was stored.
  return NextResponse.json({ success: counts.failed === 0, ...counts });
}
