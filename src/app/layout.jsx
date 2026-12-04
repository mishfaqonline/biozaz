import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import Analytics from "../components/Analytics";
import { Inter } from "next/font/google";
import { headers } from "next/headers";
import { getMissingPublicEnv, isProduction } from "../lib/env";
import JsonLd from "../components/JsonLd";
import { buildMetadata, organizationJsonLd, websiteJsonLd, siteUrl } from "../lib/site";
import { AuthProvider } from "../lib/useAuth";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter"
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#102A43"
};

const searchConsoleVerification = process.env.NEXT_PUBLIC_SEARCH_CONSOLE_VERIFICATION;
const defaultTitle = "Medical Equipment, Ultrasound Systems & Healthcare Technology";

export const metadata = {
  metadataBase: new URL(siteUrl),
  ...buildMetadata({
    title: defaultTitle,
    description:
      "Biozaz supplies medical equipment including ultrasound systems, healthcare IT solutions, and diagnostic technologies for hospitals and clinics.",
    path: "/"
  }),
  title: {
    default: `Biozaz | ${defaultTitle}`,
    template: "%s | Biozaz"
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"]
  },
  manifest: "/site.webmanifest",
  keywords: [
    "Biozaz",
    "medical equipment",
    "PACS",
    "DICOM viewer",
    "ultrasound systems",
    "medical imaging",
    "radiology workflow",
    "diagnostic imaging"
  ]
};

export default async function RootLayout({ children }) {
  const missingPublicEnv = getMissingPublicEnv();
  const nonce = (await headers()).get("x-nonce") || undefined;
  return (
    <html lang="en">
      <head>
        {searchConsoleVerification ? (
          <meta name="google-site-verification" content={searchConsoleVerification} />
        ) : null}
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
      </head>
      <body className={`${inter.variable} font-sans`}>
        <AuthProvider>
          <Analytics nonce={nonce} />
          {!isProduction && missingPublicEnv.length > 0 ? (
            <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-sm px-4 py-2">
              Missing public env vars: {missingPublicEnv.join(", ")}
            </div>
          ) : null}
          <Navbar />
          <WhatsAppButton />
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
