import Link from "next/link";
import Breadcrumbs from "../../components/Breadcrumbs";
import JsonLd from "../../components/JsonLd";
import { solutionList } from "../../content/solutions";
import { buildMetadata, breadcrumbJsonLd } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Healthcare IT and Imaging Solution Guides",
  description:
    "Practical guides to PACS, DICOM viewers, hospital system integration, imaging infrastructure and support planning from Biozaz.",
  path: "/solutions"
});

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Solutions", path: "/solutions" }
];

export default function Page() {
  return (
    <main className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <section className="card p-8 md:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">
          Solution Guides
        </p>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">
          Plan Imaging and Healthcare IT Workflows
        </h1>
        <p className="text-slate-700 mt-5 max-w-3xl leading-relaxed">
          These guides explain the practical decisions behind PACS, DICOM viewing, hospital system
          integration, imaging infrastructure and support planning. They are written to help teams
          ask better questions before selecting equipment or software.
        </p>
      </section>

      <section className="grid md:grid-cols-2 gap-6 mt-10">
        {solutionList.map((solution) => (
          <Link key={solution.slug} href={solution.path} className="card p-6 hover:shadow-md transition">
            <p className="text-sm font-semibold text-sky-700">{solution.eyebrow}</p>
            <h2 className="text-2xl font-bold text-slate-900 mt-2">{solution.name}</h2>
            <p className="text-slate-600 mt-3 leading-relaxed">{solution.description}</p>
            <p className="text-sky-700 font-semibold text-sm mt-4">Read the guide →</p>
          </Link>
        ))}
      </section>

      <section className="card p-8 md:p-10 mt-12">
        <h2 className="text-2xl font-bold text-slate-900">Need help with a specific workflow?</h2>
        <p className="text-slate-700 mt-3">
          Share your clinical scope, existing systems and infrastructure details. Biozaz can help
          map requirements and discuss suitable equipment or healthcare IT options.
        </p>
        <div className="flex flex-wrap gap-4 mt-5 text-sm">
          <Link href="/quote" className="text-sky-700 font-semibold underline">Request a quote</Link>
          <Link href="/contact" className="text-sky-700 font-semibold underline">Contact the team</Link>
          <Link href="/healthcare-it" className="text-sky-700 font-semibold underline">Healthcare IT overview</Link>
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
