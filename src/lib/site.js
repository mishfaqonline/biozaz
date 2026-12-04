// Canonical public domain. Deployments can override with NEXT_PUBLIC_SITE_URL.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.biozaz.com";
const canonicalBase = siteUrl.replace(/\/$/, "");

export const organization = {
  name: "Biozaz",
  legalName: "BIOZAZ (Pvt) Ltd",
  url: siteUrl,
  logo: `${canonicalBase}/images/biozaz-logo.png`,
  email: "info@biozaz.com",
  telephone: "+92 336 4446339",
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

export const defaultOpenGraphImage = buildAbsoluteUrl("/opengraph-image");

export const buildMetadata = ({
  title,
  description,
  path = "/",
  image = defaultOpenGraphImage,
  type = "website",
  index = true
}) => {
  const url = buildAbsoluteUrl(path);
  const ogTitle = title.includes("Biozaz") ? title : `${title} | Biozaz`;
  return {
    title,
    description,
    alternates: { canonical: url },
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
      siteName: "Biozaz",
      images: [{ url: image, alt: ogTitle }],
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
  name: organization.name,
  legalName: organization.legalName,
  url: organization.url,
  logo: organization.logo,
  email: organization.email,
  telephone: organization.telephone,
  address: {
    "@type": "PostalAddress",
    ...organization.address
  },
  sameAs: organization.sameAs
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Biozaz",
  url: canonicalBase,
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
