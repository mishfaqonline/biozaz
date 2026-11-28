import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import SessionCookieSync from "../components/SessionCookieSync";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import { getMissingPublicEnv, isProduction } from "../lib/env";
import JsonLd from "../components/JsonLd";
import { buildMetadata, organizationJsonLd, websiteJsonLd, siteUrl } from "../lib/site";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-plus-jakarta"
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-cormorant"
});

export const metadata = {
  metadataBase: new URL(siteUrl),
  ...buildMetadata({
    title: "Biozaz | Medical Equipment, Ultrasound Systems & Healthcare Technology",
    description:
      "Biozaz supplies advanced medical equipment including ultrasound systems, healthcare IT solutions, skincare devices, and diagnostic technologies for hospitals and clinics.",
    path: "/"
  }),
  title: {
    default: "Biozaz | Medical Equipment, Ultrasound Systems & Healthcare Technology",
    template: "%s | Biozaz"
  },
  keywords: [
    "Biozaz",
    "medical equipment",
    "PACS",
    "DICOM viewer",
    "ultrasound systems",
    "medical imaging",
    "radiology workflow",
    "skincare equipment"
  ]
};

export default function RootLayout({ children }) {
  const missingPublicEnv = getMissingPublicEnv();
  return (
    <html lang="en">
      <head>
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
      </head>
      <body className={`${plusJakarta.variable} ${cormorant.variable}`}>
        <SessionCookieSync />
        {!isProduction && missingPublicEnv.length > 0 ? (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-sm px-4 py-2">
            Missing public env vars: {missingPublicEnv.join(", ")}
          </div>
        ) : null}
        <Navbar />
        <WhatsAppButton />
        {children}
        <Footer />
      </body>
    </html>
  );
}
