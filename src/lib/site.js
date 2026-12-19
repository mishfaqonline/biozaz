// Canonical public domain. Deployments can override with NEXT_PUBLIC_SITE_URL.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.biozaz.com";
const canonicalBase = siteUrl.replace(/\/$/, "");

// Single source of truth for entity naming (F-11). Do not invent facts.
export const brand = {
  // Display/marketing name used across the site UI.
  displayName: "Biozaz",
  // Legal/registered name used in legal/footer/schema contexts where appropriate.
  legalName: "BIOZAZ (Pvt) Ltd",
  shortLegalName: "BIOZAZ (Pvt) Ltd",
  // TODO(owner): confirm preferred public trademark styling (e.g. "Biozaz" vs "Biozaz™").
  trademarkName: "Biozaz"
};

export const organization = {
  name: brand.legalName,
  displayName: brand.displayName,
  legalName: brand.legalName,
  url: siteUrl,
  logo: `${canonicalBase}/logo.png`,
  email: "info@biozaz.com",
  telephone: "+92 336 4446339",
  whatsapp: "923364446339",
  hours: "Mon-Sat, 9AM-5PM (PKT)",
  address: {
    streetAddress:
      "G2, 13A, Sindhi Muslim Cooperative Housing Society Cooperative Housing Society Block A Sindhi Muslim CHS (SMCHS)",
    addressLocality: "Karachi",
    postalCode: "75400",
    addressCountry: "PK"
  },
  sameAs: ["https://www.instagram.com/biozazofficial/"]
};

export const buildAbsoluteUrl = (path = "/") => {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${canonicalBase}${path.startsWith("/") ? path : `/${path}`}`;
};

export const defaultOpenGraphImage = buildAbsoluteUrl("/og-logo.png");

const BRAND_PATTERN = /\bBiozaz\b/i;

const hasBrand = (value) => BRAND_PATTERN.test(String(value || "").trim());

export const buildMetadata = ({
  title,
  description,
  path = "/",
  image = defaultOpenGraphImage,
  imageAlt,
  type = "website",
  index = true
}) => {
  const url = buildAbsoluteUrl(path);
  const resolvedTitle = String(title || "").trim();
  // The root layout appends the brand suffix once. When a title already
  // contains the brand, render it verbatim to avoid double branding.
  const metadataTitle = hasBrand(resolvedTitle)
    ? { absolute: resolvedTitle }
    : resolvedTitle;
  const ogTitle = hasBrand(resolvedTitle)
    ? resolvedTitle
    : `${resolvedTitle} | ${brand.displayName}`;
  return {
    title: metadataTitle,
    description,
    alternates: {
      canonical: url,
      languages: {
        "en-PK": url,
        "x-default": url
      }
    },
    robots: {
      index,
      follow: index,
      googleBot: {
        index,
        follow: index,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1
      }
    },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: brand.displayName,
      locale: "en_PK",
      images: [{ url: image, alt: imageAlt || "Biozaz", width: 1200, height: 630 }],
      type
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [image]
    }
  };
};

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${canonicalBase}/#organization`,
  name: organization.name,
  legalName: organization.legalName,
  url: organization.url,
  logo: organization.logo,
  description:
    "Biozaz supplies medical equipment and healthcare technology solutions, including ultrasound systems, healthcare IT, PACS, DICOM viewing, and diagnostic imaging technologies.",
  email: organization.email,
  telephone: organization.telephone,
  address: {
    "@type": "PostalAddress",
    ...organization.address
  },
  areaServed: "PK",
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: organization.telephone,
      email: organization.email,
      contactType: "sales",
      areaServed: "PK",
      availableLanguage: ["en", "ur"]
    },
    {
      "@type": "ContactPoint",
      telephone: `+${organization.whatsapp}`,
      contactType: "customer support",
      contactOption: "HearingImpairedSupported",
      areaServed: "PK",
      availableLanguage: ["en", "ur"]
    }
  ],
  sameAs: organization.sameAs
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${canonicalBase}/#website`,
  name: brand.displayName,
  url: canonicalBase,
  publisher: {
    "@id": `${canonicalBase}/#organization`
  },
  potentialAction: {
    "@type": "SearchAction",
    target: `${canonicalBase}/products?search={search_term_string}`,
    "query-input": "required name=search_term_string"
  }
};

export const breadcrumbJsonLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: buildAbsoluteUrl(item.path)
  }))
});

export const faqJsonLd = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer
    }
  }))
});
