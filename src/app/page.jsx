import HomePage from "../components/HomePage";
import JsonLd from "../components/JsonLd";
import { buildMetadata, breadcrumbJsonLd, faqJsonLd } from "../lib/site";

export const metadata = buildMetadata({
  title: "Medical Equipment Supplier in Pakistan | Biozaz",
  description:
    "Biozaz supplies ultrasound machines, healthcare IT, and diagnostic equipment for hospitals and clinics across Pakistan. Request a quote or demo today.",
  path: "/"
});

const homepageFaqs = [
  {
    question: "What does Biozaz supply?",
    answer:
      "Biozaz supplies medical equipment and healthcare technology including ultrasound systems, PACS and DICOM viewer solutions, and diagnostic imaging software."
  },
  {
    question: "Who does Biozaz serve?",
    answer:
      "Biozaz serves hospitals, clinics, diagnostic centers, mobile imaging providers, and healthcare teams that need practical medical technology."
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
