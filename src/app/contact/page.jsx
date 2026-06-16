import ContactPage from "../../components/ContactPage";

export const metadata = {
  title: "Contact Biozaz",
  description:
    "Contact Biozaz for medical imaging systems, PACS, ultrasound, and skincare equipment.",
  alternates: { canonical: "https://biozaz.com/contact" }
};

export default function Page() {
  return (
    <div className="pt-24">
      <ContactPage />
    </div>
  );
}
