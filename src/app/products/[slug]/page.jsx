import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { getProductSlug, normalizeSlug } from "../../../utils/slug";
import ProductPdfButton from "../../../components/ProductPdfButton";
import ProductQrCode from "../../../components/ProductQrCode";
import ProductGallery from "../../../components/ProductGallery";
import ClientPrice from "../../../components/ClientPrice";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { fromDbProduct } from "../../../utils/productMap";
import { allProducts } from "../../../assets/products";
import {
  buildMetadata,
  breadcrumbJsonLd as buildBreadcrumbJsonLd,
  faqJsonLd,
  buildAbsoluteUrl
} from "../../../lib/site";
import {
  PUBLIC_PRODUCT_COLUMNS,
  withPublicProductFields
} from "../../../lib/productFields";

export const revalidate = 60;

const PRODUCT_SLUG_ALIASES = {
  // Canon Aplio Go: legacy/alternate slug -> canonical slug
  "canon-aplio-go-ultrasound": "canon-aplio-go"
};

const resolveCanonicalSlug = (slug) => {
  const normalized = normalizeSlug(slug);
  return PRODUCT_SLUG_ALIASES[normalized] || normalized;
};

const findProduct = async (slug) => {
  const supabase = createSupabaseServerClient();
  const target = resolveCanonicalSlug(slug);
  if (supabase) {
    const { data } = await supabase
      .from("products")
      .select(PUBLIC_PRODUCT_COLUMNS)
      .order("id", { ascending: true });
    const found = (data || []).find((p) => normalizeSlug(getProductSlug(p)) === target);
    if (found) return withPublicProductFields(fromDbProduct(found));
  }

  const fallback = allProducts.find((p) => normalizeSlug(getProductSlug(p)) === target);
  return fallback ? withPublicProductFields(fallback) : null;
};

const normalizeUrl = (value) => {
  const url = typeof value === "string" ? value : value?.src;
  if (!url || typeof url !== "string") return undefined;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/")) return buildAbsoluteUrl(url);
  return buildAbsoluteUrl(`/${url}`);
};

const normalizeProductImages = (images = []) =>
  [...new Set((images || []).map((image) => normalizeUrl(image)).filter(Boolean))];

const truncateDescription = (value, max = 155) => {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
};

const getCategoryPath = (category) => {
  const map = {
    Ultrasound: "/ultrasound",
    "Healthcare IT": "/healthcare-it"
  };
  return map[category] || "/products";
};

const getProductFaqs = (product) => [
  {
    question: `Who is ${product.name} suitable for?`,
    answer: `${product.name} may be suitable for healthcare teams evaluating ${String(product.category || "medical equipment").toLowerCase()} for their clinical workflow. Final suitability depends on your use case, site requirements, and configuration.`
  },
  {
    question: `Can Biozaz provide a quote for ${product.name}?`,
    answer:
      "Yes. Biozaz can provide a quotation after confirming your required configuration, quantity, site requirements, and any deployment or integration needs."
  },
  {
    question: `What should be confirmed before purchase?`,
    answer:
      "Confirm the intended clinical application, required specifications, compatibility with existing systems, training needs, warranty terms, and service/support expectations with our team before procurement."
  }
];

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) return {};

  const canonicalSlug = getProductSlug(product);
  const requested = normalizeSlug(slug);
  if (requested && requested !== normalizeSlug(canonicalSlug)) {
    permanentRedirect(`/products/${canonicalSlug}`);
  }

  const title = product.metaTitle || product.name;
  const description = truncateDescription(product.metaDescription || product.fullDetails);
  const image = normalizeUrl(product.images?.[0]) || normalizeUrl("/icon-512.png");

  return buildMetadata({
    title,
    description,
    path: `/products/${canonicalSlug}`,
    image,
    type: "website"
  });
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) notFound();

  const canonicalSlug = getProductSlug(product);
  const requested = normalizeSlug(slug);
  if (requested && requested !== normalizeSlug(canonicalSlug)) {
    permanentRedirect(`/products/${canonicalSlug}`);
  }

  const productUrl = buildAbsoluteUrl(`/products/${getProductSlug(product)}`);
  const relatedProducts = allProducts
    .filter((item) => item.category === product.category && getProductSlug(item) !== getProductSlug(product))
    .slice(0, 3);
  const faqs = getProductFaqs(product);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: product.category, path: getCategoryPath(product.category) },
    { name: product.name, path: `/products/${getProductSlug(product)}` }
  ];
  const specs = product.specs && typeof product.specs === "object" ? Object.entries(product.specs) : [];
  const features = Array.isArray(product.features) ? product.features : [];

  // Products are quotation-only: no verified public price, product-specific
  // review or rating exists, so Product rich-result markup is intentionally
  // not emitted. ItemPage describes the page truthfully instead.
  const productImages = normalizeProductImages(product.images);
  const productPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    name: product.name,
    description: product.metaDescription || product.fullDetails,
    url: productUrl,
    isPartOf: { "@type": "WebSite", name: "Biozaz", url: buildAbsoluteUrl("/") },
    ...(productImages.length
      ? {
          image: productImages,
          primaryImageOfPage: { "@type": "ImageObject", url: productImages[0] }
        }
      : {})
  };

  return (
    <main id="main-content" className="page-shell">
      <div className="container-page py-8 sm:py-10">
        <Breadcrumbs items={breadcrumbs} />

        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <div>
            <ProductGallery images={product.images} alts={product.imageAlts} name={product.name} />
            <p className="mt-3 text-xs leading-5 text-muted">
              Images are for reference. Final configuration, included accessories, and availability should be confirmed with Biozaz.
            </p>
          </div>

          <div>
            <Badge variant="brand">{product.category}</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{product.name}</h1>
            <ClientPrice productId={product.id} className="mt-4" />
            <p className="mt-4 text-base leading-7 text-muted">{product.metaDescription || product.fullDetails}</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button as={Link} href={`/quote?product=${encodeURIComponent(product.id)}`} variant="primary">
                Request a quote
              </Button>
              <Button as={Link} href="/demo" variant="secondary">
                Book a demo
              </Button>
              <ProductPdfButton product={product} />
            </div>

            <div className="mt-8 rounded-card border border-line bg-white p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">What to confirm</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                <li>Clinical application and intended workflow.</li>
                <li>Required configuration, accessories, and site readiness.</li>
                <li>Warranty, training, and service/support terms.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <section className="card p-6 lg:col-span-2">
            <h2 className="text-2xl font-semibold text-ink">Overview</h2>
            <p className="mt-4 text-sm leading-7 text-muted">{product.fullDetails || product.metaDescription}</p>

            {features.length > 0 ? (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-ink">Key features</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {features.map((feature, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-6 text-muted">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-teal" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <aside className="card p-6">
            <h2 className="text-lg font-semibold text-ink">Product details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="font-medium text-ink">Category</dt>
                <dd className="mt-1 text-muted">{product.category}</dd>
              </div>
              <div>
                <dt className="font-medium text-ink">Product reference</dt>
                <dd className="mt-1 text-muted">{String(product.id)}</dd>
              </div>
            </dl>
            <div className="mt-6 border-t border-line pt-5">
              <p className="text-sm font-medium text-ink">Share or save</p>
              <div className="mt-3">
                <ProductQrCode url={productUrl} />
              </div>
            </div>
          </aside>
        </div>

        {specs.length > 0 ? (
          <section className="mt-6 card p-6">
            <h2 className="text-2xl font-semibold text-ink">Technical specifications</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Specifications are based on available product information. Confirm final configuration and applicability with Biozaz.
            </p>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                <tbody>
                  {specs.map(([key, value]) => (
                    <tr key={key} className="border-t border-line align-top">
                      <th className="w-1/3 py-3 pr-4 text-left font-medium capitalize text-ink">{String(key).replace(/_/g, " ")}</th>
                      <td className="py-3 text-muted">{String(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        <section className="mt-6 card p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-ink">Frequently asked questions</h2>
          <div className="mt-5 space-y-4">
            {faqs.map((faq) => (
              <details key={faq.question} className="rounded-md border border-line bg-canvas/50 p-4">
                <summary className="cursor-pointer list-none font-medium text-ink">{faq.question}</summary>
                <p className="mt-3 text-sm leading-6 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {relatedProducts.length > 0 ? (
          <section className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Related products</p>
                <h2 className="mt-2 text-2xl font-semibold text-ink">More in {product.category}</h2>
              </div>
              <Link href={getCategoryPath(product.category)} className="text-sm font-semibold text-brand-teal hover:text-brand-tealHover">
                View category
              </Link>
            </div>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {relatedProducts.map((item) => (
                <Link key={item.id} href={`/products/${getProductSlug(item)}`} className="card block p-5 transition-colors hover:border-brand-teal/35">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-teal">{item.category}</p>
                  <h3 className="mt-2 text-lg font-semibold text-ink">{item.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted line-clamp-3">{item.metaDescription || item.fullDetails}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-10 rounded-card border border-line bg-brand-mist/50 p-6 sm:p-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold text-ink">Need help confirming the right configuration?</h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              Share your clinical application, site requirements, and preferred configuration. Biozaz can help confirm product fit before procurement.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button as={Link} href={`/quote?product=${encodeURIComponent(product.id)}`} variant="primary">Request a quote</Button>
              <Button as={Link} href="/contact" variant="secondary">Contact Biozaz</Button>
            </div>
          </div>
        </section>

        <JsonLd data={productPageJsonLd} />
        <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
        <JsonLd data={faqJsonLd(faqs)} />
      </div>
    </main>
  );
}
