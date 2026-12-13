import { withPublicProductFields } from "../productFields.js";
import { normalizeText, tokenize, detectIntent, expandQueryTokens } from "./nlp.js";
import { SUGGESTED_QUESTIONS } from "./lexicon.js";
import { buildHandoffActions } from "./guardrails.js";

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
  { id:"company", type:"company", title:"Biozaz company", url:"/about",
    text:"Biozaz (BIOZAZ (Pvt) Ltd) is a Pakistan-based medical equipment and healthcare technology supplier headquartered in Karachi, Pakistan. It supplies ultrasound systems, healthcare IT, PACS and DICOM viewing workflows, and diagnostic imaging equipment." },
  { id:"contact", type:"contact", title:"Contact Biozaz", url:"/contact",
    text:"Email: info@biozaz.com. Phone/WhatsApp: +92 336 4446339. Address: Karachi, Pakistan." },
  { id:"quote", type:"action", title:"Request a quote", url:"/quote",
    text:"Request a quote by sharing your product requirement, use case, site/city, and configuration needs." },
  { id:"demo", type:"action", title:"Book a demo", url:"/demo",
    text:"Book a demo by sharing the system or workflow you want to evaluate." },
  { id:"ultrasound", type:"category", title:"Ultrasound systems", url:"/ultrasound",
    text:"Ultrasound category. Public models listed include Canon Aplio Go, Toshiba Aplio 500, and Xario 200. Confirm configuration and suitability with Biozaz." },
  { id:"healthcare-it", type:"category", title:"Healthcare IT / PACS / DICOM", url:"/healthcare-it",
    text:"Healthcare IT category including PACS and DICOM viewing workflows. Public products listed include BIOZAZ Web-Based Zero Footprint PACS & DICOM Viewer and Vitrea 3D Visualization Software." }
];

const fieldLabel = (key) => String(key || "").replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\b\w/g, (m) => m.toUpperCase());

const safeUrl = (url = "") => {
  if (typeof url !== "string") return "";
  if (url.startsWith("/")) return url;
  return "";
};

const productToDoc = (product) => {
  const p = withPublicProductFields(product);
  const specs = p?.specs && typeof p.specs === "object" ? Object.entries(p.specs) : [];
  const features = Array.isArray(p?.features) ? p.features.filter(Boolean).map(String) : [];
  return {
    id: `product:${p?.slug || p?.id}`,
    type: "product",
    title: String(p?.name || "Product"),
    slug: String(p?.slug || ""),
    url: p?.slug ? `/products/${p.slug}` : "/products",
    category: String(p?.category || ""),
    description: String(p?.metaDescription || "").trim(),
    fullDetails: String(p?.fullDetails || "").trim(),
    features,
    specs,
    text: [p?.name, p?.category, p?.metaDescription, features.join(" "), specs.map(([k,v]) => `${k} ${v}`).join(" "), p?.fullDetails].filter(Boolean).join(" ")
  };
};

const getDocs = async (products) => {
  const source = Array.isArray(products) ? products : await loadDefaultProducts();
  return [...PUBLIC_FACTS, ...source.map(productToDoc)];
};

const scoreDoc = (query, tokens, doc) => {
  const normQuery = normalizeText(query);
  const title = normalizeText(doc.title);
  const cat = normalizeText(doc.category || "");
  const text = normalizeText(doc.text || "");
  let score = 0;
  if (title && normQuery.includes(title)) score += 20;
  for (const t of tokens) {
    if (!t) continue;
    if (title.includes(t)) score += 8;
    if (cat.includes(t)) score += 6;
    if (normalizeText(doc.slug || "").includes(t)) score += 5;
    if (text.includes(t)) score += 2;
  }
  // small boost for product docs when query looks like a product query
  if (doc.type === "product" && /\b(aplio|xario|vitrea|canon|toshiba|ultrasound|pacs|dicom|viewer)\b/.test(normQuery)) score += 2;
  return score;
};

const findMentionedProduct = (messages = [], docs = []) => {
  const productDocs = docs.filter((d) => d.type === "product");
  for (const msg of [...messages].reverse()) {
    const norm = normalizeText(msg?.content || "");
    if (!norm) continue;
    const found = productDocs.find((p) => norm.includes(normalizeText(p.title)) || (p.slug && norm.includes(normalizeText(p.slug.replace(/-/g, " ")))));
    if (found) return found;
  }
  return null;
};

const topDocs = (query, docs, limit = 4) => {
  const tokens = expandQueryTokens(query);
  return docs
    .map((doc) => ({ doc, score: scoreDoc(query, tokens, doc) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
    .slice(0, limit);
};

const langPick = (lang, en, ur) => (lang === "ur" ? ur : en);

const formatProductAnswer = (doc, lang) => {
  const lines = [];
  lines.push(langPick(lang, `${doc.title}`, `${doc.title}`));
  if (doc.category) lines.push(langPick(lang, `Category: ${doc.category}`, `زمرہ: ${doc.category}`));
  if (doc.description) lines.push(langPick(lang, `Summary: ${doc.description}`, `خلاصہ: ${doc.description}`));
  if (doc.features.length) {
    const feats = doc.features.slice(0, 4).map((f) => `- ${f}`).join("\n");
    lines.push(langPick(lang, `Key features (from listed data):\n${feats}`, `اہم خصوصیات (درج شدہ ڈیٹا کے مطابق):\n${feats}`));
  }
  if (doc.specs.length) {
    const specs = doc.specs.slice(0, 5).map(([k, v]) => `- ${fieldLabel(k)}: ${String(v)}`).join("\n");
    lines.push(langPick(lang, `Specifications (from listed data):\n${specs}`, `وضاحتیں (درج شدہ ڈیٹا کے مطابق):\n${specs}`));
  }
  lines.push(langPick(lang, `Product page: ${doc.url}`, `پروڈکٹ صفحہ: ${doc.url}`));
  lines.push(langPick(lang, "For exact configuration, availability, and quotation, please contact Biozaz.", "درست کنفیگریشن، دستیابی اور کوٹیشن کے لیے براہِ کرم Biozaz سے رابطہ کریں۔"));
  return lines.join("\n\n");
};

const formatCompareAnswer = (docs, lang) => {
  const items = docs.filter((d) => d.type === "product").slice(0, 2);
  if (items.length < 2) return null;
  const keys = ["category", "features", "specs"];
  const lines = [langPick(lang, `Comparison (from listed data): ${items[0].title} vs ${items[1].title}`, `موازنہ (درج شدہ ڈیٹا کے مطابق): ${items[0].title} بمقابلہ ${items[1].title}`)];
  for (const p of items) {
    const feats = p.features.length ? p.features.slice(0,3).join("; ") : langPick(lang, "Not listed", "درج نہیں");
    const specs = p.specs.length ? p.specs.slice(0,3).map(([k,v])=>`${fieldLabel(k)}: ${v}`).join("; ") : langPick(lang, "Not listed", "درج نہیں");
    lines.push(`${p.title}\n- ${langPick(lang,"Category","زمرہ")}: ${p.category || langPick(lang,"Not listed","درج نہیں")}\n- ${langPick(lang,"Features","خصوصیات")}: ${feats}\n- ${langPick(lang,"Specs","وضاحتیں")}: ${specs}\n- ${langPick(lang,"Page","صفحہ")}: ${p.url}`);
  }
  lines.push(langPick(lang, "For pricing/availability or a detailed recommendation, contact Biozaz.", "قیمت/دستیابی یا تفصیلی سفارش کے لیے Biozaz سے رابطہ کریں۔"));
  return lines.join("\n\n");
};

const handoffReply = (lang, reason) => {
  const base = langPick(lang,
    "I can help with Biozaz product information, quotes, demos, and contact details.",
    "میں Biozaz کی مصنوعات، کوٹیشن، ڈیمو اور رابطے کی معلومات میں مدد کر سکتا/سکتی ہوں۔");
  const map = {
    pricing_or_availability: langPick(lang, "I can’t confirm pricing or availability from public website data. Please contact Biozaz for an exact quote and availability.", "میں ویب سائٹ کے عوامی ڈیٹا سے قیمت یا دستیابی کی تصدیق نہیں کر سکتا/سکتی۔ درست کوٹیشن اور دستیابی کے لیے Biozaz سے رابطہ کریں۔"),
    quote: langPick(lang, "I can connect you to the right next step for a quote.", "میں آپ کو کوٹیشن کے لیے درست اگلے مرحلے تک لے جا سکتا/سکتی ہوں۔"),
    demo: langPick(lang, "I can connect you to the right next step for a demo.", "میں آپ کو ڈیمو کے لیے درست اگلے مرحلے تک لے جا سکتا/سکتی ہوں۔"),
    contact: langPick(lang, "You can contact Biozaz using the details below.", "آپ نیچے دی گئی تفصیلات کے ذریعے Biozaz سے رابطہ کر سکتے ہیں۔"),
    low: langPick(lang, "I’m not fully sure from the available public information. Please choose an option below or contact Biozaz.", "مجھے دستیاب عوامی معلومات سے پوری طرح یقین نہیں ہے۔ براہِ کرم نیچے کوئی آپشن منتخب کریں یا Biozaz سے رابطہ کریں۔")
  };
  return `${map[reason] || base}`;
};

const suggestionsFor = (lang) => (SUGGESTED_QUESTIONS[lang] || SUGGESTED_QUESTIONS.en).slice(0, 3);

export const answerFromPublicData = async ({ messages = [], language = "en", products } = {}) => {
  const docs = await getDocs(products);
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const intent = detectIntent(lastUser);
  const ranked = topDocs(lastUser, docs, 4);
  const top = ranked[0];
  const confidence = top ? top.score : 0;
  const lastProduct = findMentionedProduct(messages.slice(0, -1), docs);

  // medical advice handled earlier in handler, but keep safe
  if (intent === "medical_advice") {
    return { reply: handoffReply(language, "low"), actions: buildHandoffActions(), sources: [], suggestions: suggestionsFor(language), confidence: 0, intent };
  }

  if (intent === "pricing_or_availability") {
    const p = (top?.doc?.type === "product" ? top.doc : lastProduct);
    return { reply: handoffReply(language, "pricing_or_availability"), actions: buildHandoffActions(p?.slug || ""), sources: p ? [{ title: p.title, url: p.url }] : [], suggestions: suggestionsFor(language), confidence, intent };
  }

  if (intent === "quote" || intent === "demo" || intent === "contact_hours_location" || intent === "support_ticket" || intent === "warranty") {
    const p = (top?.doc?.type === "product" ? top.doc : lastProduct);
    const reason = intent === "quote" ? "quote" : intent === "demo" ? "demo" : "contact";
    const contact = docs.find((d) => d.id === "contact");
    const reply = `${handoffReply(language, reason)}\n\n${langPick(language, "Contact", "رابطہ")}: info@biozaz.com | +92 336 4446339\n${langPick(language, "Quote", "کوٹیشن")}: /quote\n${langPick(language, "Demo", "ڈیمو")}: /demo`;
    return { reply, actions: buildHandoffActions(p?.slug || ""), sources: [p, contact].filter(Boolean).map((d) => ({ title: d.title, url: d.url })), suggestions: suggestionsFor(language), confidence, intent };
  }

  if (intent === "greeting") {
    return { reply: langPick(language, "Hello. I can help with Biozaz products, PACS/DICOM solutions, quotes, and demos. What would you like to know?", "السلام علیکم۔ میں Biozaz کی مصنوعات، PACS/DICOM حل، کوٹیشن اور ڈیمو کے بارے میں مدد کر سکتا/سکتی ہوں۔ آپ کیا جاننا چاہتے ہیں؟"), actions: [], sources: [], suggestions: suggestionsFor(language), confidence: 1, intent };
  }
  if (intent === "thanks") {
    return { reply: langPick(language, "You're welcome. If you need product details, a quote, or a demo, I can help.", "خوش آمدید۔ اگر آپ کو مصنوعات کی معلومات، کوٹیشن یا ڈیمو چاہیے تو میں مدد کر سکتا/سکتی ہوں۔"), actions: [], sources: [], suggestions: suggestionsFor(language), confidence: 1, intent };
  }

  if (intent === "compare_products") {
    const productDocs = ranked.map((r) => r.doc).filter((d) => d.type === "product");
    // if only one mentioned, try to include last mentioned product
    if (productDocs.length === 1 && lastProduct && lastProduct.slug !== productDocs[0].slug) productDocs.push(lastProduct);
    const reply = formatCompareAnswer(productDocs, language);
    if (reply) return { reply, actions: [], sources: productDocs.slice(0,2).map((d)=>({title:d.title,url:d.url})), suggestions: suggestionsFor(language), confidence, intent };
  }

  // product_info / category / solutions / fallback
  const productDoc = (top?.doc?.type === "product" ? top.doc : null) || ((intent === "product_info" || /connectivity|spec|feature|اس کی|اس کے/.test(normalizeText(lastUser))) ? lastProduct : null);
  if (productDoc && confidence >= 6) {
    return { reply: formatProductAnswer(productDoc, language), actions: wantsHandoffActions(intent) ? buildHandoffActions(productDoc.slug) : [], sources: [{ title: productDoc.title, url: productDoc.url }], suggestions: suggestionsFor(language), confidence, intent };
  }

  const nonProductTop = top?.doc && top.doc.type !== "product" ? top.doc : ranked.find((r)=>r.doc.type!=="product")?.doc;
  if (nonProductTop && confidence >= 4) {
    const reply = `${nonProductTop.title}\n\n${nonProductTop.text}\n\n${langPick(language, "More:", "مزید:")} ${nonProductTop.url}`;
    return { reply, actions: [], sources: [{ title: nonProductTop.title, url: nonProductTop.url }], suggestions: suggestionsFor(language), confidence, intent };
  }

  return {
    reply: handoffReply(language, "low"),
    actions: buildHandoffActions(lastProduct?.slug || ""),
    sources: [],
    suggestions: suggestionsFor(language),
    confidence,
    intent
  };
};

const wantsHandoffActions = (intent) => ["quote","demo","pricing_or_availability","contact_hours_location"].includes(intent);

// Back-compat for existing tests/imports
export const getPublicSnippets = async (products) => {
  const docs = await getDocs(products);
  return docs.map((d) => ({ id: d.id, type: d.type, title: d.title, slug: d.slug, url: d.url, text: d.text }));
};
export const retrievePublicContext = async (query, { limit = 4, products } = {}) => {
  const docs = await getDocs(products);
  const ranked = topDocs(query, docs, limit);
  const selected = ranked.map((r) => ({ id: r.doc.id, type: r.doc.type, title: r.doc.title, slug: r.doc.slug, url: r.doc.url, text: r.doc.text }));
  if (selected.length < limit && !selected.some((s) => s.id === "contact")) {
    const contact = docs.find((d) => d.id === "contact");
    if (contact) selected.push({ id: contact.id, type: contact.type, title: contact.title, slug: contact.slug, url: contact.url, text: contact.text });
  }
  return selected;
};
export const formatContextForPrompt = (snippets = []) => {
  if (!snippets.length) return "No matching public context found.";
  return snippets.map((s, i) => `[#${i + 1} ${s.type}] ${s.title}\nURL: ${s.url}\n${s.text}`).join("\n\n");
};
