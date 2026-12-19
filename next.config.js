/** @type {import('next').NextConfig} */
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

// Development-only: phones and tablets on the same network open the dev server
// by its LAN address. Next.js blocks dev-only chunks and HMR for hosts that are
// not listed here, which leaves those devices with an unhydrated page (menus
// and forms do nothing). Auto-allow this machine's LAN addresses; set
// ALLOWED_DEV_ORIGINS (comma separated) for a custom hostname.
const devLanOrigins =
  process.env.NODE_ENV === "development"
    ? Object.values(os.networkInterfaces())
        .flat()
        .filter((entry) => entry && entry.family === "IPv4" && !entry.internal)
        .map((entry) => entry.address)
    : [];
const allowedDevOrigins =
  process.env.NODE_ENV === "development"
    ? Array.from(
        new Set([
          "localhost",
          "127.0.0.1",
          ...devLanOrigins,
          ...(process.env.ALLOWED_DEV_ORIGINS || "")
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean)
        ])
      )
    : undefined;

const supabaseHost = (() => {
  const configured =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  try {
    const url = new URL(configured);
    return url.protocol === "https:" ? url.hostname : null;
  } catch {
    return null;
  }
})();

const legacyRedirects = (() => {
  try {
    const file = path.join(__dirname, "scripts", "legacy-urls.json");
    const items = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
})();

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  trailingSlash: false,
  ...(allowedDevOrigins ? { allowedDevOrigins } : {}),
  devIndicators: {
    buildActivity: false
  },
  experimental: {
    optimizePackageImports: ["lucide-react"]
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost }]
      : []
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "biozaz.com" }],
        destination: "https://www.biozaz.com/:path*",
        permanent: true
      },
      ...legacyRedirects.map((r) => ({
        source: r.source,
        destination: r.destination,
        permanent: r.permanent !== false
      }))
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-site" },
          // HSTS preload is kept (owner-approved). Risk: preload is hard to roll back and
          // requires HTTPS on all subdomains. Rollback: remove preload/includeSubDomains,
          // lower max-age, then request preload removal only if previously submitted.
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" }
        ]
      }
    ];
  }
};

module.exports = nextConfig;
