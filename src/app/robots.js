export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/client", "/client/", "/login", "/api/"]
      }
    ],
    sitemap: "https://biozaz.com/sitemap.xml"
  };
}
