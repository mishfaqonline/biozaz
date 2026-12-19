import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import JsonLd from "../../components/JsonLd";
import { solutionList } from "../../content/solutions";
import { buildMetadata, breadcrumbJsonLd } from "../../lib/site";

export const metadata = buildMetadata({
  title: "PACS, DICOM & HIS Guides for Pakistan | Biozaz",
  description:
    "Practical guides to PACS, DICOM viewing, HIS integration, and imaging infrastructure for hospitals and diagnostic centers in Pakistan.",
  path: "/solutions"
});

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Solutions", path: "/solutions" }
];

export default function Page() {
  return (
    <main id="main-content" className="container-page pt-28 pb-20">
      <Breadcrumbs items={breadcrumbs} />
      <section className="card border border-line bg-white p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-teal">
          Solution Guides
        </p>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink mt-3">
          Plan Imaging and Healthcare IT Workflows
        </h1>
        <p className="text-muted mt-5 max-w-3xl leading-relaxed">
          These guides explain the practical decisions behind PACS, DICOM viewing, hospital system
          integration, imaging infrastructure and support planning. They are written to help teams
          ask better questions before selecting equipment or software.
        </p>
      </section>

      <section className="grid md:grid-cols-2 gap-6 mt-10">
        {solutionList.map((solution) => (
          <Link key={solution.slug} href={solution.path} className="card border border-line bg-white p-6 transition hover:shadow-md">
            <p className="text-sm font-semibold text-brand-teal">{solution.eyebrow}</p>
            <h2 className="text-2xl font-semibold text-ink mt-2">{solution.name}</h2>
            <p className="text-muted mt-3 leading-relaxed">{solution.description}</p>
            <p className="text-sky-700 font-semibold text-sm mt-4">Read the guide →</p>
          </Link>
        ))}
      </section>

      <section className="card border border-line bg-white p-8 md:p-10 mt-12">
        <h2 className="text-2xl font-semibold text-ink">Need help with a specific workflow?</h2>
        <p className="text-muted mt-3">
          Share your clinical scope, existing systems and infrastructure details. Biozaz can help
          map requirements and discuss suitable equipment or healthcare IT options.
        </p>
        <div className="flex flex-wrap gap-4 mt-5 text-sm">
          <Link href="/quote" className="text-brand-teal font-semibold underline underline-offset-4">Request a quote</Link>
          <Link href="/contact" className="text-brand-teal font-semibold underline underline-offset-4">Contact the team</Link>
          <Link href="/healthcare-it" className="text-brand-teal font-semibold underline underline-offset-4">Healthcare IT overview</Link>
          <Link href="/resources/glossary" className="text-brand-teal font-semibold underline underline-offset-4">Imaging glossary</Link>
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
