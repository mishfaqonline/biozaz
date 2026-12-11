import Link from "next/link";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "../../../lib/site";

const TERMS = [
  {
    term: "DICOM",
    definition:
      "DICOM (Digital Imaging and Communications in Medicine) is a standard for storing, transmitting, and describing medical imaging data so compatible systems can exchange studies consistently."
  },
  {
    term: "PACS",
    definition:
      "A PACS (Picture Archiving and Communication System) stores, indexes, and distributes medical images. It helps authorized users retrieve and review studies as part of an imaging workflow."
  },
  {
    term: "RIS",
    definition:
      "A RIS (Radiology Information System) manages radiology workflow information such as scheduling, orders, reporting steps, and operational tracking. It is commonly connected to imaging systems."
  },
  {
    term: "HL7",
    definition:
      "HL7 is a family of standards for exchanging clinical and administrative health information between systems. In imaging projects it is often used alongside DICOM for orders, patient data, and results workflows."
  },
  {
    term: "VNA",
    definition:
      "A VNA (Vendor Neutral Archive) is an archive designed to store medical images and related objects in a way that is less dependent on a single PACS vendor. Suitability depends on workflow and governance needs."
  },
  {
    term: "Zero-footprint viewer",
    definition:
      "A zero-footprint viewer is a DICOM/image viewer that runs in a supported web browser without local workstation installation. Access still depends on permissions, network policy, and browser support."
  }
];

export const metadata = buildMetadata({
  title: "Medical Imaging Glossary",
  description:
    "Plain-language definitions for DICOM, PACS, RIS, HL7, VNA, and zero-footprint viewer terms used in healthcare imaging and IT planning.",
  path: "/resources/glossary"
});

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Resources", path: "/resources/glossary" },
  { name: "Glossary", path: "/resources/glossary" }
];

export default function GlossaryPage() {
  return (
    <main id="main-content" className="max-w-5xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <section className="card p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Resources</p>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">Medical Imaging Glossary</h1>
        <p className="mt-5 max-w-3xl text-slate-700 leading-relaxed">
          Short, plain-language definitions for common imaging and healthcare IT terms. These
          definitions are general and meant to support evaluation and planning; confirm system
          capabilities and standards support for your specific deployment.
        </p>
      </section>

      <section className="mt-10 grid gap-5">
        {TERMS.map((item) => (
          <article key={item.term} className="card p-6">
            <h2 className="text-2xl font-bold text-slate-900">{item.term}</h2>
            <p className="mt-3 text-slate-700 leading-relaxed">{item.definition}</p>
          </article>
        ))}
      </section>

      <section className="mt-10 card p-6">
        <h2 className="text-xl font-bold text-slate-900">Related guides</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link href="/solutions/pacs" className="text-sky-700 font-semibold underline">PACS guide</Link>
          <Link href="/solutions/dicom-viewer" className="text-sky-700 font-semibold underline">DICOM viewer guide</Link>
          <Link href="/solutions/his-integration" className="text-sky-700 font-semibold underline">HIS integration guide</Link>
          <Link href="/solutions" className="text-sky-700 font-semibold underline">All solution guides</Link>
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Glossary", path: "/resources/glossary" }])} />
    </main>
  );
}
