import { withPublicProductFields } from "../productFields.js";

let _defaultProducts = null;
const loadDefaultProducts = async () => {
  if (_defaultProducts) return _defaultProducts;
  try {
    const mod = await import("../../assets/products.js");
    _defaultProducts = Array.isArray(mod.allProducts) ? mod.allProducts : [];
  } catch {
    _defaultProducts = [];
  }
  return _defaultProducts;
};

const PUBLIC_FACTS = [
  {
    id: "company",
    type: "company",
    title: "Biozaz company",
    text: "Biozaz (BIOZAZ (Pvt) Ltd) is a Pakistan-based medical equipment and healthcare technology supplier headquartered in Karachi. It helps hospitals, clinics, and diagnostic centres evaluate ultrasound systems, PACS and DICOM workflows, and diagnostic imaging technology.",
    url: "/about"
  },
  {
    id: "contact",
    type: "contact",
    title: "Contact Biozaz",
    text: "Contact Biozaz for quotes, demos, and product information. Email: info@biozaz.com. Phone/WhatsApp: +92 336 4446339. Address: Karachi, Pakistan.",
    url: "/contact"
  },
  {
    id: "quote",
    type: "action",
    title: "Request a quote",
    text: "To request a quote, share your product requirement, use case, site/city, and configuration needs. Use the quote form.",
    url: "/quote"
  },
  {
    id: "demo",
    type: "action",
    title: "Book a demo",
    text: "To book a demo, share the system or workflow you want to evaluate. Use the demo form.",
    url: "/demo"
  },
  {
    id: "ultrasound",
    type: "category",
    title: "Ultrasound systems",
    text: "Biozaz supplies ultrasound systems for clinical imaging workflows. Public models listed on the website include ultrasound systems such as Canon Aplio Go, Toshiba Aplio 500, and Xario 200. Confirm configuration and suitability with Biozaz.",
    url: "/ultrasound"
  },
  {
    id: "healthcare-it",
    type: "category",
    title: "Healthcare IT / PACS / DICOM",
    text: "Biozaz offers healthcare IT solutions including PACS and DICOM viewer workflows. Public products listed on the website include BIOZAZ Web-Based Zero Footprint PACS & DICOM Viewer and Vitrea 3D Visualization Software. Confirm configuration and suitability with Biozaz.",
    url: "/healthcare-it"
  }
];

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const tokenize = (value) => normalize(value).split(" ").filter((t) => t.length > 1);

const scoreText = (queryTokens, text) => {
  const hay = normalize(text);
  if (!hay) return 0;
  let score = 0;
  for (const token of queryTokens) {
    if (!token) continue;
    if (hay === token) score += 8;
    if (hay.includes(token)) score += 3;
    const hits = hay.split(token).length - 1;
    if (hits > 1) score += Math.min(hits, 3);
  }
  return score;
};

const productToSnippet = (product) => {
  const p = withPublicProductFields(product);
  const specs = p?.specs && typeof p.specs === "object"
    ? Object.entries(p.specs).slice(0, 8).map(([k, v]) => `${k}: ${String(v)}`).join("; ")
    : "";
  const features = Array.isArray(p?.features) ? p.features.slice(0, 5).join(" | ") : "";
  return {
    id: `product:${p?.slug || p?.id}`,
    type: "product",
    title: p?.name || "Product",
    slug: p?.slug || "",
    url: p?.slug ? `/products/${p.slug}` : "/products",
    text: [
      `Name: ${p?.name || ""}`,
      `Category: ${p?.category || ""}`,
      p?.metaDescription ? `Description: ${p.metaDescription}` : "",
      features ? `Features: ${features}` : "",
      specs ? `Specs: ${specs}` : "",
      p?.fullDetails ? `Details: ${String(p.fullDetails).slice(0, 500)}` : ""
    ].filter(Boolean).join("\n")
  };
};

export const getPublicSnippets = async (products) => {
  const source = Array.isArray(products) ? products : await loadDefaultProducts();
  const safeProducts = source.map(productToSnippet);
  return [...PUBLIC_FACTS, ...safeProducts];
};

export const retrievePublicContext = async (query, { limit = 4, products } = {}) => {
  const tokens = tokenize(query);
  const snippets = await getPublicSnippets(products);
  if (tokens.length === 0) return snippets.filter((s) => s.type !== "product").slice(0, limit);

  const scored = snippets
    .map((snippet) => ({
      snippet,
      score:
        scoreText(tokens, snippet.title) * 3 +
        scoreText(tokens, snippet.text) +
        scoreText(tokens, snippet.slug || "") * 2 +
        scoreText(tokens, snippet.type)
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.snippet.title.localeCompare(b.snippet.title));

  const selected = [];
  const seen = new Set();
  for (const item of scored) {
    if (seen.has(item.snippet.id)) continue;
    seen.add(item.snippet.id);
    selected.push(item.snippet);
    if (selected.length >= limit) break;
  }

  if (selected.length < limit && !selected.some((s) => s.id === "contact")) {
    const contact = snippets.find((s) => s.id === "contact");
    if (contact) selected.push(contact);
  }
  return selected;
};

export const formatContextForPrompt = (snippets = []) => {
  if (!snippets.length) return "No matching public context found.";
  return snippets
    .map((s, i) => `[#${i + 1} ${s.type}] ${s.title}\nURL: ${s.url}\n${s.text}`)
    .join("\n\n");
};
