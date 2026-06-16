import AboutPage from "../../components/AboutPage";
import JsonLd from "../../components/JsonLd";
import { buildMetadata, buildAbsoluteUrl } from "../../lib/site";

export const metadata = buildMetadata({
  title: "About Biozaz Medical Equipment and Healthcare Technology",
  description:
    "Learn about Biozaz, our mission, vision, and history in advanced medical devices and healthcare IT solutions.",
  path: "/about"
});

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Biozaz",
  url: buildAbsoluteUrl("/about"),
  description:
    "Biozaz is a Pakistan-based medical equipment and healthcare technology company serving hospitals, clinics, and diagnostic centers."
};

export default function Page() {
  return (
    <>
      <AboutPage />
      <JsonLd data={aboutJsonLd} />
    </>
  );
}
