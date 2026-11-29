"use client";

import Script from "next/script";

const gaMeasurementId = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
const isValidGa4Id = /^G-[A-Z0-9]+$/i.test(gaMeasurementId || "");

/** Optional GA4 hook. Renders nothing unless a valid public measurement ID is configured. */
export default function Analytics({ nonce }) {
  if (!isValidGa4Id) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
        strategy="afterInteractive"
        nonce={nonce}
      />
      <Script id="biozaz-ga4-init" strategy="afterInteractive" nonce={nonce}>
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(gaMeasurementId)});`}
      </Script>
    </>
  );
}
