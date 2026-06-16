import ContactPage from "../../components/ContactPage";
import JsonLd from "../../components/JsonLd";
import { buildMetadata, buildAbsoluteUrl, organization } from "../../lib/site";

export const metadata = buildMetadata({
  title: "Contact Biozaz for Medical Equipment Quotes",
  description:
    "Contact Biozaz for ultrasound systems, PACS, DICOM viewer solutions, skincare devices, diagnostic equipment, and healthcare IT support.",
  path: "/contact"
});

const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact Biozaz",
  url: buildAbsoluteUrl("/contact"),
  mainEntity: {
    "@type": "Organization",
    name: organization.name,
    telephone: organization.telephone,
    email: organization.email,
    address: {
      "@type": "PostalAddress",
      ...organization.address
    }
  }
};

export default function Page() {
  return (
    <div className="pt-24">
      <ContactPage />
      <JsonLd data={contactJsonLd} />
    </div>
  );
}
