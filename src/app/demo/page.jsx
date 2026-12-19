import Link from "next/link";
import EnquiryFormClient from "../../components/EnquiryFormClient";
import Breadcrumbs from "../../components/Breadcrumbs";
import { buildMetadata, breadcrumbJsonLd } from "../../lib/site";
import JsonLd from "../../components/JsonLd";

export const metadata = buildMetadata({
  title: "Book a Medical Equipment Demo in Pakistan | Biozaz",
  description:
    "Book a Biozaz demo for ultrasound machines, PACS, DICOM viewers, and healthcare IT solutions. See the right fit before you buy.",
  path: "/demo"
});

export default async function DemoPage({ searchParams }) {
  const params = await searchParams;
  const product = params?.product;
  const productId = typeof product === "string" ? product.slice(0, 64) : "";
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Book a Demo", path: "/demo" }
  ];

  return (
    <main id="main-content" className="container-page max-w-5xl pt-28 pb-20">
      <Breadcrumbs items={breadcrumbs} />
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <h1 className="section-heading">Book a Demo</h1>
          <p className="section-subtitle mt-3">
            Tell us which system or workflow you want to evaluate. We will follow up to arrange a
            demonstration tailored to your team.
          </p>
          <div className="card border border-line bg-white p-6 mt-6 text-muted">
            <h2 className="text-lg font-semibold text-ink">Popular demo topics</h2>
            <ul className="list-disc list-inside mt-3 space-y-2 text-sm">
              <li>Ultrasound systems and probe selection</li>
              <li>PACS and DICOM viewer workflows</li>
              <li>Diagnostic equipment configuration</li>
            </ul>
            <Link href="/healthcare-it" className="text-brand-teal font-semibold underline underline-offset-4 mt-4 inline-block">
              Explore healthcare IT
            </Link>
          </div>
        </div>
        <EnquiryFormClient type="demo" productId={productId} />
      </div>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
