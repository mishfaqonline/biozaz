import Link from "next/link";
import EnquiryFormClient from "../../components/EnquiryFormClient";
import Breadcrumbs from "../../components/Breadcrumbs";
import { buildMetadata, breadcrumbJsonLd } from "../../lib/site";
import JsonLd from "../../components/JsonLd";

export const metadata = buildMetadata({
  title: "Book a Product or Healthcare IT Demo",
  description:
    "Request a Biozaz demo for medical equipment, PACS, DICOM viewers or healthcare IT workflows.",
  path: "/demo"
});

export default function DemoPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Book a Demo", path: "/demo" }
  ];

  return (
    <main className="max-w-5xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <h1 className="section-heading">Book a Demo</h1>
          <p className="section-subtitle mt-3">
            Tell us which system or workflow you want to evaluate. We will follow up to arrange a
            demonstration tailored to your team.
          </p>
          <div className="card p-6 mt-6 text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">Popular demo topics</h2>
            <ul className="list-disc list-inside mt-3 space-y-2 text-sm">
              <li>Ultrasound systems and probe selection</li>
              <li>PACS and DICOM viewer workflows</li>
              <li>Diagnostic equipment configuration</li>
              <li>Skincare treatment devices</li>
            </ul>
            <Link href="/healthcare-it" className="text-sky-700 font-semibold underline mt-4 inline-block">
              Explore healthcare IT
            </Link>
          </div>
        </div>
        <EnquiryFormClient type="demo" />
      </div>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
