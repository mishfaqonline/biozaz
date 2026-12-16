import Link from "next/link";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import { buildMetadata, breadcrumbJsonLd, organization } from "../../../lib/site";

export const metadata = buildMetadata({
  title: "Editorial Policy",
  description: "How Biozaz creates and updates informational guides about medical equipment and healthcare IT in Pakistan.",
  path: "/resources/editorial-policy"
});

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Resources", path: "/resources/glossary" },
  { name: "Editorial Policy", path: "/resources/editorial-policy" }
];

export default function EditorialPolicyPage() {
  return (
    <main id="main-content" className="max-w-5xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <section className="card p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Resources</p>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">Editorial Policy</h1>
        <p className="mt-5 max-w-3xl text-slate-700 leading-relaxed">
          Biozaz publishes practical guides to help hospitals, clinics, and diagnostic centers in Pakistan evaluate medical equipment and healthcare IT. This page explains how our content is created, reviewed, and updated.
        </p>
      </section>

      <section className="mt-10 grid gap-6">
        <article className="card p-6">
          <h2 className="text-2xl font-bold text-slate-900">How content is written</h2>
          <p className="mt-3 text-slate-700 leading-relaxed">Our guides are written by the Biozaz Editorial Team using product knowledge, workflow planning experience, and publicly available manufacturer or standards information where relevant. We aim for clear, answer-first explanations that help buyers and clinical teams ask better questions before procurement.</p>
        </article>
        <article className="card p-6">
          <h2 className="text-2xl font-bold text-slate-900">How content is reviewed and updated</h2>
          <p className="mt-3 text-slate-700 leading-relaxed">Content is reviewed for clarity, accuracy, and consistency with Biozaz&apos;s published services. Pages show publication and last-updated dates when available. When product specifications, regulations, or service terms change, relevant pages should be updated. Readers should confirm final configuration, pricing, availability, and suitability with Biozaz.</p>
        </article>
        <article className="card p-6">
          <h2 className="text-2xl font-bold text-slate-900">Medical and regulatory disclaimer</h2>
          <p className="mt-3 text-slate-700 leading-relaxed">Biozaz guides are informational and intended for equipment planning and procurement education. They are not medical advice, diagnosis, or treatment guidance. For patient care decisions, consult qualified healthcare professionals. For emergencies, contact local emergency services or the nearest hospital.</p>
        </article>
        <article className="card p-6">
          <h2 className="text-2xl font-bold text-slate-900">Company facts</h2>
          <ul className="mt-3 space-y-2 text-slate-700">
            <li><span className="font-semibold text-slate-900">Legal name:</span> {organization.legalName}</li>
            <li><span className="font-semibold text-slate-900">Brand:</span> Biozaz</li>
            <li><span className="font-semibold text-slate-900">Location:</span> Karachi, Pakistan</li>
            <li><span className="font-semibold text-slate-900">What we supply:</span> Medical equipment and healthcare IT solutions, including ultrasound systems, PACS/DICOM workflows, and diagnostic imaging technology.</li>
            <li><span className="font-semibold text-slate-900">Contact:</span> {organization.email} | {organization.telephone}</li>
          </ul>
        </article>
      </section>

      <section className="mt-10 card p-6">
        <h2 className="text-xl font-bold text-slate-900">Related resources</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link href="/about" className="text-sky-700 font-semibold underline">About Biozaz</Link>
          <Link href="/blog" className="text-sky-700 font-semibold underline">Blog guides</Link>
          <Link href="/resources/glossary" className="text-sky-700 font-semibold underline">Glossary</Link>
          <Link href="/contact" className="text-sky-700 font-semibold underline">Contact</Link>
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
