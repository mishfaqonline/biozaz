import Link from "next/link";
import EnquiryFormClient from "../../components/EnquiryFormClient";
import Breadcrumbs from "../../components/Breadcrumbs";
import { buildMetadata, breadcrumbJsonLd } from "../../lib/site";
import JsonLd from "../../components/JsonLd";

export const metadata = buildMetadata({
  title: "Request a Medical Equipment Quote | Biozaz",
  description:
    "Get a medical equipment quotation in Pakistan for ultrasound, PACS, and diagnostic systems. Share your requirements and Biozaz will respond.",
  path: "/quote"
});

export default async function QuotePage({ searchParams }) {
  const { product } = await searchParams;
  const productId = typeof product === "string" ? product.slice(0, 64) : "";
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Request Quote", path: "/quote" }
  ];

  return (
    <main id="main-content" className="container-page max-w-5xl pt-28 pb-20">
      <Breadcrumbs items={breadcrumbs} />
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <h1 className="section-heading">Request a Quotation</h1>
          <p className="section-subtitle mt-3">
            Share your clinical application, configuration and quantities. We will confirm product
            fit, availability and commercial details before procurement.
          </p>
          <div className="card border border-line bg-white p-6 mt-6 text-muted">
            <h2 className="text-lg font-semibold text-ink">What to include</h2>
            <ul className="list-disc list-inside mt-3 space-y-2 text-sm">
              <li>Intended department and clinical use</li>
              <li>Preferred configuration, probes or modules</li>
              <li>Quantity and delivery location</li>
              <li>Installation and service expectations</li>
            </ul>
            <Link href="/products" className="text-brand-teal font-semibold underline underline-offset-4 mt-4 inline-block">
              Browse products
            </Link>
          </div>
        </div>
        <EnquiryFormClient type="quote" productId={productId} />
      </div>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
