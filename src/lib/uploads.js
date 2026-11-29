// Client-side helpers for image uploads. The server route at /api/uploads is
// authoritative: it re-checks size, inspects magic bytes and derives the
// object path from the authenticated session.

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

/** Fast client-side feedback only; the server performs the real validation. */
export const validateImageFile = (file) => {
  if (!file || typeof file !== "object") {
    return { ok: false, error: "Choose an image to upload." };
  }

  const extension = IMAGE_EXTENSIONS[file.type];
  if (!extension) {
    return { ok: false, error: "Only JPG, PNG and WebP images are supported." };
  }

  if (typeof file.size !== "number" || file.size <= 0) {
    return { ok: false, error: "The image is empty or could not be read." };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "Images must be 5 MB or smaller." };
  }

  return { ok: true, extension };
};

/** Upload through the server so no Supabase token is exposed to browser JS. */
export const uploadImage = async (file, { bucket, scope = "self" }) => {
  const body = new FormData();
  body.append("file", file);
  body.append("bucket", bucket);
  body.append("scope", scope);

  const response = await fetch("/api/uploads", { method: "POST", body });
  let json = {};
  try {
    json = await response.json();
  } catch {
    // handled below
  }
  if (!response.ok || !json.url) {
    throw new Error(json.error || "The upload could not be completed.");
  }
  return json.url;
};
