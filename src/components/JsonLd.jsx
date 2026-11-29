import { headers } from "next/headers";

export default async function JsonLd({ data }) {
  if (!data) return null;
  const nonce = (await headers()).get("x-nonce") || undefined;

  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      dangerouslySetInnerHTML={{
        // Prevent DB-sourced text from closing the script element.
        __html: JSON.stringify(data).replace(/</g, "\\u003c")
      }}
    />
  );
}
