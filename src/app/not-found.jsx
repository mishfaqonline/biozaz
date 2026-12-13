import Link from "next/link";

export const metadata = {
  // The root layout template appends "| Biozaz" once.
  title: "Page Not Found",
  description: "The requested Biozaz page could not be found.",
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true }
  },
  alternates: { canonical: "/404" },
  openGraph: {
    title: "Page Not Found | Biozaz",
    description: "The requested Biozaz page could not be found.",
    url: "https://www.biozaz.com/404",
    siteName: "Biozaz",
    images: [{ url: "https://www.biozaz.com/opengraph-image", alt: "Biozaz medical equipment and healthcare technology" }],
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Page Not Found | Biozaz",
    description: "The requested Biozaz page could not be found.",
    images: ["https://www.biozaz.com/opengraph-image"]
  }
};

export default function NotFound() {
  return (
    <main id="main-content" className="max-w-4xl mx-auto pt-32 pb-24 px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">404</p>
      <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mt-3">Page not found</h1>
      <p className="text-slate-600 mt-4 max-w-2xl mx-auto">
        The page may have moved or the link may be incorrect. Use the links below to return to
        Biozaz medical equipment, healthcare IT, and support resources.
      </p>
      <div className="flex flex-wrap justify-center gap-3 mt-8">
        <Link className="btn-primary px-5 py-3" href="/products">
          Browse Products
        </Link>
        <Link className="btn-secondary px-5 py-3" href="/ultrasound">
          Ultrasound
        </Link>
        <Link className="btn-secondary px-5 py-3" href="/healthcare-it">
          Healthcare IT
        </Link>
        <Link className="btn-secondary px-5 py-3" href="/contact">
          Contact Biozaz
        </Link>
      </div>
    </main>
  );
}
