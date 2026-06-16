import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getProductSlug, normalizeSlug } from "../../../utils/slug";
import { normalizeImageSrc } from "../../../utils/image";
import ProductPdfButton from "../../../components/ProductPdfButton";
import ProductQrCode from "../../../components/ProductQrCode";
import ClientPrice from "../../../components/ClientPrice";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { fromDbProduct } from "../../../utils/productMap";
import { allProducts } from "../../../assets/products";
import { buildMetadata, breadcrumbJsonLd as buildBreadcrumbJsonLd, faqJsonLd } from "../../../lib/site";

export const revalidate = 60;

const findProduct = async (slug) => {
  const supabase = createSupabaseServerClient();
  const target = normalizeSlug(slug);
  if (supabase) {
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });
    const found = (data || []).find((p) => normalizeSlug(getProductSlug(p)) === target);
    if (found) return fromDbProduct(found);
  }

  const fallback = allProducts.find((p) => normalizeSlug(getProductSlug(p)) === target);
  return fallback || null;
};

const normalizeUrl = (url) => {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/")) return `https://biozaz.com${url}`;
  return `https://biozaz.com/${url}`;
};

const truncateDescription = (value, max = 155) => {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
};

const getCategoryPath = (category) => {
  const map = {
    Ultrasound: "/ultrasound",
    "Healthcare IT": "/healthcare-it",
    Skincare: "/skincare"
  };
  return map[category] || "/products";
};

const getBenefits = (product) => {
  const categoryBenefits = {
    Ultrasound: [
      "Supports faster bedside and department-level diagnostic decisions.",
      "Helps teams standardize image acquisition across common clinical workflows.",
      "Improves operational flexibility for clinics, hospitals, and mobile imaging teams."
    ],
    "Healthcare IT": [
      "Improves access to imaging studies across authorized clinical users.",
      "Reduces manual image handling and supports more efficient reporting workflows.",
      "Strengthens archiving, sharing, and continuity planning for imaging departments."
    ],
    Skincare: [
      "Expands professional treatment capability for aesthetic and dermatology clinics.",
      "Improves operator workflow with treatment-focused device controls.",
      "Supports consistent patient experiences across recurring skincare services."
    ]
  };
  return categoryBenefits[product.category] || [
    "Supports reliable clinical operations.",
    "Helps facilities match technology to patient care workflows.",
    "Provides a practical path for procurement, service, and training."
  ];
};

const getClinicalApplications = (product) => {
  const categoryApplications = {
    Ultrasound: [
      "General radiology and abdominal imaging",
      "Obstetrics, gynecology, and small-parts assessment",
      "Vascular, cardiac, emergency, and point-of-care workflows"
    ],
    "Healthcare IT": [
      "Radiology image review and reporting",
      "Multi-modality image archiving and secure sharing",
      "Tele-radiology, clinical collaboration, and diagnostic workflow management"
    ],
    Skincare: [
      "Professional aesthetic treatment programs",
      "Skin rejuvenation, cleansing, hydration, and hair reduction workflows",
      "Dermatology and beauty clinic service expansion"
    ]
  };
  return categoryApplications[product.category] || [
    "Hospital and clinic diagnostic workflows",
    "Specialty department equipment planning",
    "Preventive maintenance and lifecycle support"
  ];
};

const getProductFaqs = (product) => [
  {
    question: `Who is ${product.name} suitable for?`,
    answer: `${product.name} is suitable for healthcare teams evaluating ${product.category.toLowerCase()} technology for routine clinical use, workflow improvement, and long-term serviceability.`
  },
  {
    question: `Can Biozaz provide a quote for ${product.name}?`,
    answer:
      "Yes. Biozaz can provide a product quote after confirming configuration, accessories, deployment needs, warranty expectations, and facility requirements."
  },
  {
    question: `What should be reviewed before buying ${product.name}?`,
    answer:
      "Review clinical applications, technical specifications, connectivity, training requirements, maintenance expectations, and total cost of ownership before purchase."
  }
];

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) return {};

  const title = product.metaTitle || `${product.name} | Biozaz`;
  const description = truncateDescription(product.metaDescription || product.fullDetails);
  const url = `https://biozaz.com/products/${getProductSlug(product)}`;
  const image = normalizeUrl(product.images?.[0]?.src || product.images?.[0] || "/logotm2.svg");

  return buildMetadata({
    title,
    description,
    path: `/products/${getProductSlug(product)}`,
    image,
    type: "article"
  });
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) notFound();

  const imageSrc = normalizeImageSrc(product.images?.[0]);
  const productUrl = `https://biozaz.com/products/${getProductSlug(product)}`;
  const relatedProducts = allProducts
    .filter((item) => item.category === product.category && getProductSlug(item) !== getProductSlug(product))
    .slice(0, 3);
  const benefits = getBenefits(product);
  const clinicalApplications = getClinicalApplications(product);
  const faqs = getProductFaqs(product);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: product.category, path: getCategoryPath(product.category) },
    { name: product.name, path: `/products/${getProductSlug(product)}` }
  ];

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.metaDescription || product.fullDetails,
    image: normalizeUrl(imageSrc),
    brand: { "@type": "Brand", name: "Biozaz" },
    category: product.category,
    sku: String(product.id),
    url: productUrl,
    isRelatedTo: relatedProducts.map((item) => ({
      "@type": "Product",
      name: item.name,
      url: `https://biozaz.com/products/${getProductSlug(item)}`
    }))
  };

  const clientPrice = product.clientPrice ?? product.client_price;
  const priceValue = Number(clientPrice);
  if (clientPrice !== null && clientPrice !== undefined && clientPrice !== "" && Number.isFinite(priceValue)) {
    productJsonLd.offers = {
      "@type": "Offer",
      price: priceValue,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: productUrl
    };
  }

  const productBreadcrumbJsonLd = buildBreadcrumbJsonLd(breadcrumbs);

  return (
    <section className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="card p-6">
          {imageSrc && (
            <div className="relative w-full h-80">
              <Image
                src={imageSrc}
                alt={product.imageAlts?.[0] || product.name}
                className="object-contain rounded-xl"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            </div>
          )}
          <div className="mt-6">
            <Badge variant="sky">{product.category}</Badge>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
              {product.name}
            </h1>
            <ClientPrice
              price={product.clientPrice ?? product.client_price}
              className="mt-4"
            />
            <p className="text-slate-600 mt-4">{product.metaDescription || product.fullDetails}</p>
            <Button
              as="a"
              href={`https://wa.me/923364446339?text=Hello, I'm interested in ${encodeURIComponent(
                product.name
              )}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center justify-center px-6 py-3"
            >
              Request Quote
            </Button>
            <ProductPdfButton product={product} />
            <ProductQrCode url={productUrl} />
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-3">Key Features</h2>
          <ul className="text-slate-700 space-y-2 mb-6">
            {product.features?.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>

          <h2 className="text-xl font-bold text-slate-900 mb-3">Benefits</h2>
          <ul className="text-slate-700 space-y-2 mb-6">
            {benefits.map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>

          <h2 className="text-xl font-bold text-slate-900 mb-3">Clinical Applications</h2>
          <ul className="text-slate-700 space-y-2 mb-6">
            {clinicalApplications.map((application) => (
              <li key={application}>{application}</li>
            ))}
          </ul>

          <h2 className="text-xl font-bold text-slate-900 mb-3">Technical Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-700 mb-6">
            {product.specs &&
              Object.entries(product.specs).map(([key, value]) => (
                <div key={key}>
                  <strong className="text-slate-900 capitalize">{key}:</strong> {value}
                </div>
              ))}
          </div>

          <h2 className="text-xl font-bold text-slate-900 mb-3">Original Product Description</h2>
          <p className="text-slate-700">{product.fullDetails}</p>
        </div>
      </div>

      <section className="card p-8 md:p-10 mt-10">
        <h2 className="text-3xl font-bold text-slate-900">Product FAQ</h2>
        <div className="mt-6 space-y-5">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-lg font-bold text-slate-900">{faq.question}</h3>
              <p className="text-slate-700 mt-2">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {relatedProducts.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-3xl font-bold text-slate-900">Related Products</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-6">
            {relatedProducts.map((item) => (
              <Link key={item.id} href={`/products/${getProductSlug(item)}`} className="card p-6 hover:shadow-md transition">
                <h3 className="text-xl font-bold text-slate-900">{item.name}</h3>
                <p className="text-slate-600 mt-3 text-sm">{item.metaDescription || item.fullDetails}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="card p-8 md:p-10 mt-10">
        <h2 className="text-3xl font-bold text-slate-900">Need a Quote or Configuration Review?</h2>
        <p className="text-slate-700 mt-3">
          Share your clinical application, site requirements, and preferred configuration. Biozaz
          will help confirm the right product fit before procurement.
        </p>
        <Link href="/contact" className="btn-primary px-5 py-3 inline-flex mt-5">
          Request Quote
        </Link>
      </section>

      <JsonLd data={productJsonLd} />
      <JsonLd data={productBreadcrumbJsonLd} />
      <JsonLd data={faqJsonLd(faqs)} />
    </section>
  );
}
