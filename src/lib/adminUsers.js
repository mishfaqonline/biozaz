// Pure rules for the admin user-management API. Keeping the decisions here
// makes them testable without a database or a running Next.js server.

export const ADMIN_USER_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const PHOTO_URL_PATTERN = /^(https?:\/\/|\/)/i;

const PATCH_FIELDS = new Set([
  "id",
  "email",
  "password",
  "suspended",
  "name",
  "contact",
  "contactEmail",
  "hospitalName",
  "address",
  "photoUrl"
]);

const PROFILE_FIELDS = [
  { input: "name", column: "name", max: 120, required: true },
  { input: "contact", column: "contact", max: 80, required: true },
  { input: "contactEmail", column: "contact_email", max: 254, required: true, email: true },
  { input: "hospitalName", column: "hospital_name", max: 160, required: true },
  { input: "address", column: "address", max: 500, required: true },
  { input: "photoUrl", column: "photo_url", max: 500, required: false, photo: true }
];

const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

export const isValidAdminUserId = (value) =>
  ADMIN_USER_ID_PATTERN.test(String(value || "").trim());

/**
 * Validates a PATCH body and returns only the fields that were explicitly
 * supplied. Role is deliberately not an accepted field: suspension and profile
 * edits must never change a user's role.
 */
export const buildAdminUserPatch = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request body." };
  }

  if (Object.keys(body).some((key) => !PATCH_FIELDS.has(key))) {
    return { error: "Unsupported field in request." };
  }

  const id = String(body.id || "").trim();
  if (!isValidAdminUserId(id)) {
    return { error: "Valid user id is required." };
  }

  const authUpdates = {};
  const profileUpdates = {};
  const fields = [];

  if (hasOwn(body, "email")) {
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
      return { error: "A valid email address is required." };
    }
    authUpdates.email = email;
    // Keep the client profile email in sync when the profile exists.
    profileUpdates.email = email;
    fields.push("email");
  }

  if (hasOwn(body, "password")) {
    const password = String(body.password || "");
    if (password.length < 8 || password.length > 200) {
      return { error: "Password must be between 8 and 200 characters." };
    }
    authUpdates.password = password;
    fields.push("password");
  }

  if (hasOwn(body, "suspended")) {
    if (typeof body.suspended !== "boolean") {
      return { error: "Suspended must be true or false." };
    }
    authUpdates.ban_duration = body.suspended ? "876000h" : "none";
    fields.push("suspended");
  }

  for (const field of PROFILE_FIELDS) {
    if (!hasOwn(body, field.input)) continue;

    if (typeof body[field.input] !== "string") {
      return { error: `${field.input} must be a string.` };
    }

    const value = body[field.input].trim();
    if (field.required && !value) {
      return { error: `${field.input} cannot be empty.` };
    }
    if (value.length > field.max) {
      return { error: `${field.input} is too long.` };
    }
    if (field.email && value && !EMAIL_PATTERN.test(value)) {
      return { error: `${field.input} must be a valid email address.` };
    }
    if (field.photo && value && !PHOTO_URL_PATTERN.test(value)) {
      return { error: "photoUrl must be an http(s) or site-relative URL." };
    }

    profileUpdates[field.column] = value || null;
    fields.push(field.input);
  }

  if (fields.length === 0) {
    return { error: "No supported fields were provided." };
  }

  return { id, authUpdates, profileUpdates, fields };
};

/** clients.role is authoritative; user_metadata.role is never used. */
export const resolveAdminUserRole = (profile) =>
  typeof profile?.role === "string" ? profile.role : "";

export const mapAdminUser = (authUser, profile) => ({
  id: authUser.id,
  email: authUser.email,
  createdAt: authUser.created_at,
  lastSignInAt: authUser.last_sign_in_at,
  role: resolveAdminUserRole(profile),
  name: profile?.name || authUser.user_metadata?.name || "",
  contact: profile?.contact || authUser.user_metadata?.contact || "",
  contactEmail: profile?.contact_email || authUser.user_metadata?.contactEmail || "",
  hospitalName: profile?.hospital_name || authUser.user_metadata?.hospitalName || "",
  address: profile?.address || authUser.user_metadata?.address || "",
  photoUrl: profile?.photo_url || authUser.user_metadata?.photoUrl || "",
  bannedUntil: authUser.banned_until || null
});

export const evaluateAdminUserDeletion = ({
  actorId,
  targetId,
  targetRole,
  adminCount
}) => {
  if (!isValidAdminUserId(targetId)) {
    return { ok: false, status: 400, error: "Valid user id is required." };
  }
  if (actorId && actorId === targetId) {
    return { ok: false, status: 403, error: "You cannot delete your own account." };
  }
  if (targetRole === "admin" && Number(adminCount) <= 1) {
    return {
      ok: false,
      status: 409,
      error: "The last administrator account cannot be deleted."
    };
  }
  return { ok: true };
};

/**
 * Serializes tasks within one server process. It narrows the last-admin
 * check/delete race on a single instance; it cannot replace a database-level
 * constraint across multiple instances.
 */
export const createSerialQueue = () => {
  let tail = Promise.resolve();
  return (task) => {
    const result = tail.then(task, task);
    tail = result.then(
      () => undefined,
      () => undefined
    );
    return result;
  };
};

/**
 * Audit failures are logged server-side with a safe code only. They must not
 * fail or roll back an action that already succeeded, and must never leak
 * database details to the API response.
 */
export const recordAuditSafely = async (supabase, entry, logger = console) => {
  try {
    const { error } = await supabase.from("admin_audit_logs").insert(entry);
    if (error) {
      logger.error("admin-users audit insert failed", {
        code: error.code || "unknown"
      });
      return false;
    }
    return true;
  } catch {
    logger.error("admin-users audit insert failed", { code: "unexpected" });
    return false;
  }
};
