// Columns safe to expose to anonymous visitors.
// Never add private/pricing fields here.
export const PUBLIC_PRODUCT_COLUMNS =
  "id,name,category,slug,meta_title,meta_description,keywords,images,image_alts,short_specs,features,specs,full_details";

const PRIVATE_FIELDS = ["client_price", "clientPrice"];

/**
 * Defense in depth: removes private product fields from data that may be sent
 * to unauthenticated visitors, even if an upstream query accidentally selects them.
 */
export const withPublicProductFields = (product) => {
  if (!product) return product;
  return Object.fromEntries(
    Object.entries(product).filter(([key]) => !PRIVATE_FIELDS.includes(key))
  );
};

export const withPublicProductFieldsList = (products = []) =>
  products.map(withPublicProductFields);
