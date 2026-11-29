// Shared client-side validation for image uploads.
// The server/storage policies remain authoritative; this prevents obviously
// invalid files from being sent and keeps generated object names predictable.

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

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

export const buildImagePath = (folder, extension) => {
  const safeFolder = /^[a-z0-9_-]+$/.test(folder) ? folder : "misc";
  const unique =
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${safeFolder}/${Date.now()}-${unique}.${extension}`;
};
