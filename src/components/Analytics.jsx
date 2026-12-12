"use client";

import Script from "next/script";

const gaMeasurementId = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;
const isValidGa4Id = /^G-[A-Z0-9]+$/i.test(gaMeasurementId || "");
const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "zruj5nt00x";
const isValidClarityId = /^[a-z0-9]+$/i.test(clarityProjectId || "");

/** Optional analytics hooks. GA4 renders only when configured; Clarity uses configured/public project ID. */
export default function Analytics({ nonce }) {
  return (
    <>
      {isValidGa4Id ? (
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
      ) : null}
      {isValidClarityId ? (
        <Script id="biozaz-clarity-init" strategy="afterInteractive" nonce={nonce}>
          {`(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", ${JSON.stringify(clarityProjectId)});`}
        </Script>
      ) : null}
    </>
  );
}

