export const normalizeImageSrc = (value) => {
  if (!value) return "/logotm2.svg";
  if (typeof value === "string") {
    if (value.startsWith("http://") || value.startsWith("https://")) return value;
    if (value.startsWith("/")) return value;
    return "/logotm2.svg";
  }
  if (typeof value === "object" && typeof value.src === "string") {
    return value.src;
  }
  return "/logotm2.svg";
};
