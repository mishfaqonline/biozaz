export const normalizeImageSrc = (value) => {
  if (!value) return "/images/biozaz-logo-640.png";
  if (typeof value === "string") {
    if (value.startsWith("http://") || value.startsWith("https://")) return value;
    if (value.startsWith("/")) return value;
    return "/images/biozaz-logo-640.png";
  }
  if (typeof value === "object" && typeof value.src === "string") {
    return value.src;
  }
  return "/images/biozaz-logo-640.png";
};
