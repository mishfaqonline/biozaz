export const generateMetaTitle = (product) => {
  if (!product?.name) return "";
  // The root layout applies the "| Biozaz" suffix once. Do not store the brand
  // inside generated titles or it will render twice.
  return product.category ? `${product.name} | ${product.category}` : product.name;
};

export const generateMetaDescription = (product, maxChars = 155) => {
  const source = product.full_details?.trim() || product.short_specs?.join(", ") || "";
  if (!source) return "";
  let desc = `${product.name}: ${source}`.replace(/\s+/g, " ").trim();
  if (desc.length > maxChars) {
    const trimmed = desc.slice(0, maxChars).trimEnd();
    const lastSpace = trimmed.lastIndexOf(" ");
    desc = (lastSpace > 60 ? trimmed.slice(0, lastSpace) : trimmed).trimEnd();
  }
  return desc;
};

export const generateKeywords = (product) => {
  const specsKeys = product.specs ? Object.keys(product.specs) : [];
  const rawKeywords = [
    ...(product.short_specs || []),
    ...(product.features || []),
    ...specsKeys,
    product.name,
    product.category
  ];
  const uniqueKeywords = [...new Set(rawKeywords.map((k) => k.toString().trim()))];
  return uniqueKeywords.slice(0, 15);
};

export const generateSlug = (name) => {
  if (!name) return "";
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

export const generateImageAlts = (product) => {
  if (!product.images || product.images.length === 0) return [];
  return product.images.map((_, i) => {
    const feature = product.features?.[i] || "";
    return `${product.name}${feature ? " – " + feature : ""}`;
  });
};

export const generateSEO = (product, { includeSlug = true } = {}) => {
  const seo = {
    meta_title: generateMetaTitle(product),
    meta_description: generateMetaDescription(product),
    keywords: generateKeywords(product),
    image_alts: generateImageAlts(product)
  };
  if (includeSlug) seo.slug = generateSlug(product.name);
  return seo;
};
