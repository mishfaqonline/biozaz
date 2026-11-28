import { buildAbsoluteUrl } from "../lib/site";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/client", "/client/", "/login", "/api/"]
      }
    ],
    sitemap: buildAbsoluteUrl("/sitemap.xml")
  };
}
