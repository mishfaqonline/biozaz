import Breadcrumbs from "../../components/Breadcrumbs";
import JsonLd from "../../components/JsonLd";
import { buildMetadata, breadcrumbJsonLd, organization } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How Biozaz handles information submitted through enquiries, account registration, support and feedback features.",
  path: "/privacy"
});

export default function PrivacyPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy" }
  ];

  return (
    <main id="main-content" className="max-w-4xl mx-auto pt-24 pb-20 px-4">
      <Breadcrumbs items={breadcrumbs} />
      <h1 className="section-heading">Privacy Policy</h1>
      <article className="card p-8 md:p-10 mt-8 prose-slate text-slate-700 space-y-7">
        <section>
          <h2 className="text-2xl font-semibold text-ink">Information we receive</h2>
          <p className="mt-2">
            We receive information you submit through enquiry forms, account registration, support
            tickets, warranty records and feedback. This may include your name, email address, phone
            number, organization, product interests and the content of your message.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-ink">How we use it</h2>
          <p className="mt-2">
            We use this information to respond to enquiries, provide the client portal, manage
            support and warranty records, and maintain the website. We do not publish client prices
            or private account data.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-ink">Storage and access</h2>
          <p className="mt-2">
            Data is stored in our Supabase project. Server-side APIs use authorization checks before
            returning client or admin information. Authorized administrators can review records
            needed to support customers.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-ink">Your requests</h2>
          <p className="mt-2">
            To ask about access, correction or deletion of account information, contact us using the
            details below. We may need to verify your identity before acting on a request.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-ink">Contact</h2>
          <p className="mt-2">
            {organization.name} · {organization.email} · {organization.telephone}
          </p>
          <p className="mt-1">
            {organization.address.streetAddress}, {organization.address.addressLocality}{" "}
            {organization.address.postalCode}, {organization.address.addressCountry}
          </p>
        </section>
      </article>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </main>
  );
}
