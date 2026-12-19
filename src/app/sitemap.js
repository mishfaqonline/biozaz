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
    "/resources/glossary",
    "/resources/editorial-policy",
    "/sitemap",
    ...solutionList.map((solution) => solution.path),
    ...categoryList.map((category) => category.path),
    ...blogPosts.map((post) => `/blog/${post.slug}`)
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8
  }));

  // Use known publish dates for blog posts when available (no guessed "last updated" dates).
  const postDateByPath = new Map(blogPosts.map((post) => [`/blog/${post.slug}`, post.date]));
  for (const route of staticRoutes) {
    const postDate = postDateByPath.get(new URL(route.url).pathname);
    if (postDate) route.lastModified = new Date(`${postDate}T00:00:00Z`).toISOString();
  }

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
