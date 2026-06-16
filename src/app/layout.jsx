import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import { getMissingPublicEnv, isProduction } from "../lib/env";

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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://biozaz.com";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Biozaz | Medical Imaging, PACS, Ultrasound & Skincare Equipment",
    template: "%s | Biozaz"
  },
  description:
    "Biozaz provides medical imaging solutions including web-based PACS & DICOM viewers, ultrasound systems, and professional skincare equipment.",
  keywords: [
    "Biozaz",
    "PACS",
    "DICOM viewer",
    "ultrasound systems",
    "medical imaging",
    "radiology workflow",
    "skincare equipment"
  ],
  openGraph: {
    title: "Biozaz | Medical Imaging, PACS & Ultrasound",
    description:
      "Web-based PACS & DICOM viewer, ultrasound systems, and professional skincare devices for clinics and hospitals.",
    url: `${siteUrl}/`,
    siteName: "Biozaz",
    images: [{ url: "https://biozaz.com/logotm2.svg" }],
    type: "website"
  },
  twitter: {
    card: "summary",
    title: "Biozaz | Medical Imaging, PACS & Ultrasound",
    description:
      "Web-based PACS & DICOM viewer, ultrasound systems, and professional skincare devices for clinics and hospitals.",
    images: ["https://biozaz.com/logotm2.svg"]
  }
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Biozaz",
  url: "https://biozaz.com",
  logo: `${siteUrl}/logotm2.svg`,
  email: "info@biozaz.com",
  telephone: "+92 336 4446339",
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "G2, 13A, Sindhi Muslim Cooperative Housing Society Cooperative Housing Society Block A Sindhi Muslim CHS (SMCHS)",
    addressLocality: "Karachi",
    postalCode: "75400",
    addressCountry: "PK"
  },
  sameAs: ["https://www.instagram.com/biozazofficial/"]
};

export default function RootLayout({ children }) {
  const missingPublicEnv = getMissingPublicEnv();
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className={`${plusJakarta.variable} ${cormorant.variable}`}>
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
