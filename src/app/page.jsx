import HomePage from "../components/HomePage";
import JsonLd from "../components/JsonLd";
import { buildMetadata, breadcrumbJsonLd, faqJsonLd } from "../lib/site";

export const metadata = buildMetadata({
  title: "Biozaz | Medical Equipment, Ultrasound Systems & Healthcare Technology",
  description:
    "Biozaz supplies advanced medical equipment including ultrasound systems, healthcare IT solutions, skincare devices, and diagnostic technologies for hospitals and clinics.",
  path: "/"
});

const homepageFaqs = [
  {
    question: "What does Biozaz supply?",
    answer:
      "Biozaz supplies medical equipment and healthcare technology including ultrasound systems, PACS and DICOM viewer solutions, skincare devices, and diagnostic imaging software."
  },
  {
    question: "Who does Biozaz serve?",
    answer:
      "Biozaz serves hospitals, clinics, diagnostic centers, aesthetic practices, mobile imaging providers, and healthcare teams that need reliable medical technology."
  }
];

export default function Page() {
  return (
    <>
      <HomePage />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }])} />
      <JsonLd data={faqJsonLd(homepageFaqs)} />
    </>
  );
}
