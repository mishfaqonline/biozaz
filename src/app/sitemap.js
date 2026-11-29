import { getProductSlug } from "../utils/slug";
import { createSupabaseServerClient } from "../lib/supabase/server";
import { categoryList } from "../content/categories";
import { blogPosts } from "../content/blog";
import { solutionList } from "../content/solutions";
import { allProducts } from "../assets/products";
import { siteUrl } from "../lib/site";

export const revalidate = 3600;

export default async function sitemap() {
  const baseUrl = siteUrl.replace(/\/$/, "");
  const supabase = createSupabaseServerClient();
  const products = supabase
    ? (await supabase.from("products").select("id,slug").order("id", { ascending: true })).data || []
    : [];
  const sitemapProducts = products.length > 0 ? products : allProducts;

  const staticRoutes = [
    "",
    "/about",
    "/products",
    "/contact",
    "/quote",
    "/demo",
    "/privacy",
    "/terms",
    "/blog",
    "/solutions",
    ...solutionList.map((solution) => solution.path),
    ...categoryList.map((category) => category.path),
    ...blogPosts.map((post) => `/blog/${post.slug}`)
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8
  }));

  const productRoutes = sitemapProducts.map((product) => {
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
