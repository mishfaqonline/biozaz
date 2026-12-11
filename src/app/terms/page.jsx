import Breadcrumbs from "../../components/Breadcrumbs";
import JsonLd from "../../components/JsonLd";
import { buildMetadata, breadcrumbJsonLd, organization } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Terms of Use",
  description:
    "Terms governing use of the Biozaz website, product information, enquiries and client portal.",
  path: "/terms"
});

export default function TermsPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Terms of Use", path: "/terms" }
  ];

  return (
    <main id="main-content" className="max-w-4xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <h1 className="section-heading">Terms of Use</h1>
      <article className="card p-8 md:p-10 mt-8 prose-slate text-slate-700 space-y-7">
        <section>
          <h2 className="text-2xl font-semibold text-ink">Website information</h2>
          <p className="mt-2">
            Product descriptions and specifications on this website are provided for guidance.
            Configuration, availability, pricing and warranty terms should be confirmed with Biozaz
            before procurement.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-ink">Not medical advice</h2>
          <p className="mt-2">
            Website content and articles are general information. Clinical decisions and equipment
            selection should be made by qualified healthcare professionals according to local
            requirements and facility policy.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-ink">Enquiries and quotations</h2>
          <p className="mt-2">
            Submitting an enquiry does not create a contract. Commercial terms are agreed separately
            after requirements have been reviewed.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-ink">Client portal</h2>
          <p className="mt-2">
            Account credentials must be kept secure. Access to warranty, support and feedback
            records is restricted to authorized users and administrators.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-ink">Contact</h2>
          <p className="mt-2">
            {organization.name} · {organization.email} · {organization.telephone}
          </p>
        </section>
      </article>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
