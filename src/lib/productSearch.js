// Shared, side-effect-free catalogue filtering used by the server page and
// the client-side product grid so both render the same result set.

export const ALL_CATEGORIES = "All";

export const getProductCategories = (products = []) => [
  ALL_CATEGORIES,
  ...Array.from(
    new Set(products.map((product) => product.category).filter(Boolean))
  ).sort((a, b) => String(a).localeCompare(String(b)))
];

const searchableText = (product) =>
  [
    product.name,
    product.category,
    product.metaDescription,
    ...(product.shortSpecs || product.short_specs || []),
    ...(product.keywords || [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

export const filterProducts = (products = [], { category = ALL_CATEGORIES, search = "" } = {}) => {
  const term = String(search || "").trim().toLowerCase();
  return products.filter((product) => {
    if (category && category !== ALL_CATEGORIES && product.category !== category) return false;
    return !term || searchableText(product).includes(term);
  });
};

export const normalizeFilterInput = (value) =>
  typeof value === "string" ? value.slice(0, 120) : "";
