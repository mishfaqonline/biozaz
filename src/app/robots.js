import { buildAbsoluteUrl } from "../lib/site";

// Owner decision (see docs/audits/OWNER_INPUTS.md): training-crawler policy.
// Set to "disallow" to block training crawlers while keeping search/answer crawlers allowed.
const TRAINING_CRAWLER_POLICY = "allow";
const TRAINING_CRAWLERS = ["GPTBot", "Google-Extended", "CCBot"];
const ANSWER_AND_SEARCH_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Applebot-Extended"
];

// Private routes only. No public route starts with these prefixes.
const PUBLIC_DISALLOW = [
  "/admin",
  "/admin/",
  "/client",
  "/client/",
  "/login",
  "/api/",
  "/*?*utm_",
  "/*?*session=",
  "/*?*fbclid=",
  "/*?*gclid="
];

export default function robots() {
  const rules = [
    {
      userAgent: "*",
      allow: "/",
      disallow: PUBLIC_DISALLOW
    },
    ...ANSWER_AND_SEARCH_CRAWLERS.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: PUBLIC_DISALLOW
    })),
    ...TRAINING_CRAWLERS.map((userAgent) => ({
      userAgent,
      allow: TRAINING_CRAWLER_POLICY === "allow" ? "/" : [],
      disallow: TRAINING_CRAWLER_POLICY === "allow" ? PUBLIC_DISALLOW : ["/"]
    }))
  ];

  return {
    rules,
    sitemap: buildAbsoluteUrl("/sitemap.xml"),
    host: buildAbsoluteUrl("/")
  };
}
