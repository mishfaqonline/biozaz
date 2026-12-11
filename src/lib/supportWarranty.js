// Pure and injectable rules for support tickets and warranty reminders.

export const WARRANTY_STATUSES = new Set(["active", "expired", "pending"]);

export const isAllowedWarrantyStatus = (status) =>
  WARRANTY_STATUSES.has(String(status || "").trim().toLowerCase());

export const SUPPORT_STATUSES = new Set(["open", "in_progress", "closed"]);

export const buildSupportTicketUpdate = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request body." };
  }

  const id = String(body.id || "").trim();
  if (!id) return { error: "Ticket id is required." };

  // support_tickets has no notes column. Reject supplied notes instead of
  // silently discarding information submitted by an administrator.
  if (
    Object.prototype.hasOwnProperty.call(body, "notes") &&
    body.notes !== undefined &&
    body.notes !== null
  ) {
    return { error: "Ticket notes are not supported." };
  }

  const status = String(body.status || "").trim().toLowerCase();
  if (!SUPPORT_STATUSES.has(status)) {
    return { error: "Invalid status." };
  }

  return { id, status };
};

/** Escapes PostgreSQL LIKE metacharacters so user input is matched literally. */
export const escapeLikePattern = (value) =>
  String(value ?? "").replace(/[\\%_]/g, (character) => `\\${character}`);

export const WARRANTY_REMINDER_TITLE = "Warranty Ending Soon";

export const buildWarrantyReminderMessage = (warranty) =>
  `${warranty.product_name} ends on ${warranty.warranty_end}.`;

const logNotificationFailure = (logger, stage, error) => {
  logger.error("warranty notification failed", {
    stage,
    code: error?.code || "unknown"
  });
};

export const insertNotificationSafely = async (supabase, payload, logger = console) => {
  try {
    const { error } = await supabase.from("notifications").insert(payload);
    if (error) {
      logNotificationFailure(logger, "insert", error);
      return false;
    }
    return true;
  } catch {
    logNotificationFailure(logger, "insert", { code: "unexpected" });
    return false;
  }
};

/**
 * Delivers one in-app warranty reminder and only marks reminder_sent_at after
 * the notification exists. Existing identical notifications are treated as
 * already delivered, so retries cannot create duplicates.
 */
export const deliverWarrantyReminder = async ({
  supabase,
  warranty,
  settings,
  nowIso,
  logger = console
}) => {
  if (!settings?.in_app) return { status: "skipped" };

  const message = buildWarrantyReminderMessage(warranty);
  const { data: existing, error: existingError } = await supabase
    .from("notifications")
    .select("id")
    .eq("user_id", warranty.client_id)
    .eq("title", WARRANTY_REMINDER_TITLE)
    .eq("message", message)
    .eq("type", "warning")
    .limit(1)
    .maybeSingle();

  if (existingError) {
    logNotificationFailure(logger, "lookup", existingError);
    return { status: "failed" };
  }

  if (!existing) {
    const inserted = await insertNotificationSafely(
      supabase,
      {
        user_id: warranty.client_id,
        title: WARRANTY_REMINDER_TITLE,
        message,
        link: "/client/warranty",
        type: "warning"
      },
      logger
    );
    if (!inserted) return { status: "failed" };
  }

  const { error: updateError } = await supabase
    .from("warranties")
    .update({ reminder_sent_at: nowIso })
    .eq("id", warranty.id);

  if (updateError) {
    logNotificationFailure(logger, "mark-sent", updateError);
    return { status: "failed", notified: true };
  }

  return { status: existing ? "duplicate" : "sent" };
};

export const SUPPORT_TICKET_MAX_ATTEMPTS = 3;

export const generateTicketNumber = (
  randomValue = () =>
    globalThis.crypto?.randomUUID?.() || `${Date.now()}${Math.random()}`
) => {
  const random = randomValue();
  return `BZ-${String(random).replace(/[^a-zA-Z0-9]/g, "").slice(0, 10).toUpperCase()}`;
};

export const insertTicketWithNumber = async (
  supabase,
  payload,
  { generate = generateTicketNumber, maxAttempts = SUPPORT_TICKET_MAX_ATTEMPTS } = {}
) => {
  let lastError = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const { data, error } = await supabase
      .from("support_tickets")
      .insert({ ...payload, ticket_number: generate() })
      .select("*")
      .single();

    if (!error) return { data };
    lastError = error;
    if (error.code !== "23505") break;
  }

  return { error: lastError || { code: "ticket_number_unavailable" } };
};
