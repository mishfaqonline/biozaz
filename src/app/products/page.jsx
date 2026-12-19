import ProductsSection from "../../components/ProductsSection";
import { getProductSlug } from "../../utils/slug";
import { fromDbProduct } from "../../utils/productMap";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { allProducts } from "../../assets/products";
import { buildMetadata, breadcrumbJsonLd, buildAbsoluteUrl } from "../../lib/site";
import {
  PUBLIC_PRODUCT_COLUMNS,
  withPublicProductFieldsList
} from "../../lib/productFields";
import { filterProducts, getProductCategories, normalizeFilterInput } from "../../lib/productSearch";
import JsonLd from "../../components/JsonLd";
import Breadcrumbs from "../../components/Breadcrumbs";

export const metadata = buildMetadata({
  title: "Medical Equipment Products in Pakistan | Biozaz",
  description:
    "Browse ultrasound systems, PACS, DICOM viewers, and diagnostic equipment for Pakistani hospitals and clinics. Compare options and request a quote.",
  path: "/products"
});

export const revalidate = 60;

// Products are quotation-only with no verified offers, reviews or ratings.
// Emit a truthful, URL-based collection instead of ineligible Product markup.
const productsCollectionJsonLd = (products) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Biozaz Products",
  url: buildAbsoluteUrl("/products"),
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: product.name,
      url: buildAbsoluteUrl(`/products/${getProductSlug(product)}`)
    }))
  }
});

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const requestedCategory = normalizeFilterInput(params?.category);
  const search = normalizeFilterInput(params?.search);
  const supabase = createSupabaseServerClient();
  const products = supabase
    ? (await supabase
        .from("products")
        .select(PUBLIC_PRODUCT_COLUMNS)
        .order("id", { ascending: true })).data || []
    : [];

  const normalized =
    products.length > 0
      ? withPublicProductFieldsList(products.map(fromDbProduct))
      : withPublicProductFieldsList(allProducts);
  const category = getProductCategories(normalized).includes(requestedCategory)
    ? requestedCategory
    : "All";
  const visibleProducts = filterProducts(normalized, { category, search });
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" }
  ];

  return (
    <main id="main-content" className="container-page pt-28 pb-20">
      <Breadcrumbs items={breadcrumbs} />
      <section className="card border border-line bg-white p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-teal">
          Medical Equipment Catalog
        </p>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink mt-3">
          Biozaz Medical Equipment Products
        </h1>
        <p className="text-muted mt-5 max-w-3xl leading-relaxed">
          Compare ultrasound systems, healthcare IT platforms, PACS and DICOM viewer solutions,
          and diagnostic technologies selected for practical clinical deployment, serviceability,
          and long-term value.
        </p>
      </section>
      <ProductsSection
        products={normalized}
        initialCategory={category}
        initialSearch={search}
      />
      <JsonLd data={productsCollectionJsonLd(visibleProducts)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
