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
import { blogPosts } from "../../../content/blog";
import { glossaryTerms } from "../../../content/glossary";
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

const escapeRegExp = (value) => String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toSentenceDescription = (value, min = 120, max = 155) => {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  if (text.length <= max) return /[.!?]$/.test(text) ? text : `${text}.`;
  const slice = text.slice(0, max + 1);
  const lastSentence = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (lastSentence >= min - 1) return slice.slice(0, lastSentence + 1).trim();
  const lastSpace = slice.slice(0, max - 1).lastIndexOf(" ");
  const clipped = (lastSpace > 60 ? slice.slice(0, lastSpace) : slice.slice(0, max - 1)).trim().replace(/[,:;\-]+$/, "");
  return `${clipped}.`;
};

const cleanProductText = (value, productName) => {
  let text = String(value || "").replace(/\s+/g, " ").trim();
  const name = String(productName || "").trim();
  if (!name) return text;
  const namePattern = escapeRegExp(name);
  text = text.replace(new RegExp(`^${namePattern}\\s*[:\\-–]\\s*`, "i"), "").trim();
  text = text.replace(new RegExp(`^${namePattern}\\s+(?=${namePattern}\\b)`, "i"), "").trim();
  text = text.replace(new RegExp(`^${namePattern}\\s*[:\\-–]\\s*`, "i"), "").trim();
  return text;
};

const buildProductDescription = (product, max = 155) => {
  const name = String(product?.name || "Product").trim();
  const category = String(product?.category || "Medical equipment").trim();
  const raw = cleanProductText(product?.metaDescription || product?.fullDetails || "", name);
  const candidate = toSentenceDescription(raw, 90, max);
  const looksBroken = !candidate || candidate.length < 60 || /\b(assis|imag|configur|clinica|with|and|for|to|the)$/i.test(candidate.replace(/\.$/, ""));
  if (!looksBroken) return candidate;
  const fallback = `${name} ${category.toLowerCase()} solution from Biozaz. Request configuration details, availability, and a quotation.`;
  return toSentenceDescription(fallback, 60, max);
};

const SPEC_LABELS = {
  display: "Display",
  doppler: "Doppler",
  probes: "Probes",
  imagingModes: "Imaging modes",
  storage: "Storage",
  connectivity: "Connectivity",
  weight: "Weight",
  warranty: "Warranty",
  dimensions: "Dimensions",
  power: "Power",
  frequency: "Frequency",
  channels: "Channels",
  battery: "Battery",
  operatingConditions: "Operating conditions",
  regulatoryClearances: "Regulatory clearances"
};

const formatSpecLabel = (key) => {
  const raw = String(key || "").trim();
  if (!raw) return "Specification";
  if (SPEC_LABELS[raw]) return SPEC_LABELS[raw];
  const normalized = raw.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").trim();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const getCategoryPath = (category) => {
  const map = {
    Ultrasound: "/ultrasound",
    "Healthcare IT": "/healthcare-it"
  };
  return map[category] || "/products";
};

const getProductFaqs = (product) => {
  const name = String(product?.name || "this product").trim();
  const category = String(product?.category || "medical equipment").trim().toLowerCase();
  return [
    {
      question: `What is ${name} used for?`,
      answer: `${name} is a ${category} product listed by Biozaz for healthcare teams evaluating this workflow. Review the listed features and specifications to confirm fit for your clinical use case. Final suitability depends on your site requirements and configuration.`
    },
    {
      question: `Who is ${name} best suited for?`,
      answer: `${name} is intended for healthcare teams that need a ${category.toLowerCase()} solution aligned with their clinical workflow. Hospitals, clinics, and diagnostic centers should confirm user roles, patient volume, and site readiness before selection.`
    },
    {
      question: `Does Biozaz provide installation, training, and after-sales support?`,
      answer: `Biozaz can discuss installation planning, user training, warranty, and after-sales support options for ${name}. Confirm the exact scope, response process, and maintenance responsibilities in writing before purchase.`
    },
    {
      question: `Can I request a quote or demo for ${name}?`,
      answer: `Yes. You can request a quote or book a demo for ${name}. Share your required configuration, quantity, site requirements, and deployment needs so Biozaz can respond with relevant details.`
    },
    {
      question: `What should I confirm before buying ${name}?`,
      answer: `Before procurement, confirm intended application, required specifications, compatibility with existing systems, training, warranty, and support expectations for ${name}. Final configuration and availability should be confirmed with Biozaz.`
    }
  ];
};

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
  const description = buildProductDescription(product, 155);
  const socialDescription = buildProductDescription(product, 200);
  const image = normalizeUrl(product.images?.[0]) || normalizeUrl("/icon-512.png");

  const imageAlt = `${product.name} ${product.category ? `- ${product.category}` : ""} product image`.trim();
  return buildMetadata({
    title,
    description,
    path: `/products/${canonicalSlug}`,
    image,
    imageAlt,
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
    description: buildProductDescription(product, 220),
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
            <p className="mt-4 text-base leading-7 text-muted">{buildProductDescription(product, 220)}</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button as={Link} href={`/quote?product=${encodeURIComponent(canonicalSlug)}`} variant="primary">
                Request a quote
              </Button>
              <Button as={Link} href={`/demo?product=${encodeURIComponent(canonicalSlug)}`} variant="secondary">
                Book a demo
              </Button>
              <ProductPdfButton product={product} />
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
                <ProductQrCode url={productUrl} name={product.name} />
              </div>
            </div>
          </aside>
        </div>

            <div className="mt-8 rounded-card border border-line bg-white p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">What to confirm</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                <li>Clinical application and intended workflow.</li>
                <li>Required configuration, accessories, and site readiness.</li>
                <li>Warranty, training, and service/support terms.</li>
              </ul>
            </div>
        {specs.length > 0 ? (
          <section className="mt-6 card p-6">
            <h2 className="text-2xl font-semibold text-ink">Technical specifications</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Specifications are based on available product information. Confirm final configuration and applicability with Biozaz.
            </p>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="border-t border-line text-left">
                    <th scope="col" className="w-1/3 py-3 pr-4 font-semibold text-ink">Specification</th>
                    <th scope="col" className="py-3 font-semibold text-ink">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {specs.map(([key, value]) => (
                    <tr key={key} className="border-t border-line align-top">
                      <th scope="row" className="w-1/3 py-3 pr-4 text-left font-medium text-ink">{formatSpecLabel(key)}</th>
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
                <summary className="cursor-pointer list-none font-medium text-ink"><h3 className="inline text-base font-semibold text-ink">{faq.question}</h3></summary>
                <p className="mt-3 text-sm leading-6 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {relatedProducts.length > 0 ? (
          <section className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">More in {product.category}</p>
                <h2 className="mt-2 text-2xl font-semibold text-ink">Related products</h2>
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

        <section className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h2 className="text-2xl font-semibold text-ink">Related guides</h2>
            <ul className="mt-4 space-y-2">
              {blogPosts.filter((p) => p.relatedProductsCategory === product.category || (product.category === "Healthcare IT" && p.category === "Healthcare IT")).slice(0, 3).map((post) => (
                <li key={post.slug}><Link href={`/blog/${post.slug}`} className="text-brand-teal font-semibold hover:underline">{post.title}</Link></li>
              ))}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="text-2xl font-semibold text-ink">Related glossary terms</h2>
            <ul className="mt-4 space-y-2">
              {glossaryTerms.filter((t) => t.relatedCategory === (product.category === "Healthcare IT" ? "/healthcare-it" : "/ultrasound") || t.relatedCategory === "/diagnostic-equipment").slice(0, 4).map((t) => (
                <li key={t.slug}><Link href={`/resources/glossary#${t.slug}`} className="text-brand-teal font-semibold hover:underline">{t.term}</Link><span className="text-sm text-muted"> — {t.whyItMatters}</span></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-10 rounded-card border border-line bg-brand-mist/50 p-6 sm:p-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold text-ink">Need help confirming the right configuration?</h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              Share your clinical application, site requirements, and preferred configuration. Biozaz can help confirm product fit before procurement.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button as={Link} href={`/quote?product=${encodeURIComponent(canonicalSlug)}`} variant="primary">Request a quote</Button>
              <Button as={Link} href={`/demo?product=${encodeURIComponent(canonicalSlug)}`} variant="secondary">Book a demo</Button>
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
