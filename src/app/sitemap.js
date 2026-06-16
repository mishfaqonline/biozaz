import { getProductSlug } from "../utils/slug";
import { createSupabaseServerClient } from "../lib/supabase/server";

export const revalidate = 3600;

export default async function sitemap() {
  const baseUrl = "https://biozaz.com";
  const supabase = createSupabaseServerClient();
  const products = supabase
    ? (await supabase.from("products").select("*").order("id", { ascending: true })).data || []
    : [];

  const staticRoutes = [
    "",
    "/about",
    "/products",
    "/contact"
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8
  }));

  const productRoutes = products.map((product) => {
    const updatedAt = product.updated_at || product.updatedAt;
    const entry = {
      url: `${baseUrl}/products/${getProductSlug(product)}`,
      changeFrequency: "monthly",
      priority: 0.7
    };
    if (updatedAt) entry.lastModified = new Date(updatedAt).toISOString();
    return entry;
  });

  return [...staticRoutes, ...productRoutes];
}
