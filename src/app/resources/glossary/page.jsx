import Link from "next/link";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import { glossaryTerms } from "../../../content/glossary";
import { buildMetadata, breadcrumbJsonLd, buildAbsoluteUrl } from "../../../lib/site";

export const metadata = buildMetadata({
  title: "Medical Imaging and Healthcare IT Glossary",
  description:
    "Plain-language definitions for ultrasound, DICOM, PACS, HIS, LIS, RIS, HL7, maintenance, and healthcare IT terms used in Pakistan.",
  path: "/resources/glossary"
});

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Resources", path: "/resources/glossary" },
  { name: "Glossary", path: "/resources/glossary" }
];

const definedTermSetJsonLd = {
  "@context": "https://schema.org",
  "@type": "DefinedTermSet",
  name: "Biozaz Medical Imaging and Healthcare IT Glossary",
  url: buildAbsoluteUrl("/resources/glossary"),
  hasDefinedTerm: glossaryTerms.map((item) => ({
    "@type": "DefinedTerm",
    name: item.term,
    description: item.definition,
    url: buildAbsoluteUrl(`/resources/glossary#${item.slug}`)
  }))
};

export default function GlossaryPage() {
  return (
    <main id="main-content" className="max-w-5xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <section className="card p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Resources</p>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">Medical Imaging and Healthcare IT Glossary</h1>
        <p className="mt-5 max-w-3xl text-slate-700 leading-relaxed">
          Short, plain-language definitions for common ultrasound, imaging, and healthcare IT terms. These
          definitions are general and meant to support evaluation and planning in Pakistan; confirm system
          capabilities, standards support, and service terms for your specific deployment.
        </p>
      </section>

      <section className="mt-10 grid gap-5">
        {glossaryTerms.map((item) => (
          <article key={item.term} id={item.slug} className="card p-6 scroll-mt-24">
            <h2 className="text-2xl font-bold text-slate-900">{item.term}</h2>
            <p className="mt-3 text-slate-700 leading-relaxed">{item.definition}</p>
            <p className="mt-3 text-sm text-slate-700"><span className="font-semibold text-slate-900">Why it matters:</span> {item.whyItMatters}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <Link href={item.relatedGuide} className="text-sky-700 font-semibold underline">Related guide</Link>
              <Link href={item.relatedSolution} className="text-sky-700 font-semibold underline">Related solution</Link>
              <Link href={item.relatedCategory} className="text-sky-700 font-semibold underline">Related category</Link>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-10 card p-6">
        <h2 className="text-xl font-bold text-slate-900">Related resources</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link href="/blog" className="text-sky-700 font-semibold underline">Blog guides</Link>
          <Link href="/solutions" className="text-sky-700 font-semibold underline">Solution guides</Link>
          <Link href="/products" className="text-sky-700 font-semibold underline">Products</Link>
          <Link href="/quote" className="text-sky-700 font-semibold underline">Request a quote</Link>
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Glossary", path: "/resources/glossary" }])} />
      <JsonLd data={definedTermSetJsonLd} />
    </main>
  );
}
