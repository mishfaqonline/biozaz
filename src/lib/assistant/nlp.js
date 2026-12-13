import { INTENT_PATTERNS, SYNONYMS } from "./lexicon.js";

const URDU_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const TATWEEL = /\u0640/g;
const PUNCT = /[^\p{L}\p{N}\s-]+/gu;

const DIGIT_MAP = {
  "۰":"0","۱":"1","۲":"2","۳":"3","۴":"4","۵":"5","۶":"6","۷":"7","۸":"8","۹":"9",
  "٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9"
};

export const normalizeText = (value = "") => {
  let s = String(value || "").toLowerCase().normalize("NFKC");
  s = s.replace(URDU_DIACRITICS, "").replace(TATWEEL, "");
  s = s.replace(/[٠-٩۰-۹]/g, (ch) => DIGIT_MAP[ch] || ch);
  // unify common Arabic/Urdu variants
  s = s.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[ۀہة]/g, "ہ").replace(/ؤ/g, "و").replace(/ئ/g, "ی");
  s = s.replace(PUNCT, " ").replace(/\s+/g, " ").trim();
  return s;
};

export const tokenize = (value = "") => normalizeText(value).split(" ").filter((t) => t.length > 1);

export const detectIntent = (text = "") => {
  const raw = String(text || "");
  const norm = normalizeText(raw);
  for (const entry of INTENT_PATTERNS) {
    if (entry.patterns.some((p) => p.test(raw) || p.test(norm))) return entry.intent;
  }
  // fallback heuristics
  if (/\b(aplio|xario|vitrea|canon|toshiba)\b/i.test(norm)) return "product_info";
  if (/ultrasound|pacs|dicom/.test(norm)) return "category_browse";
  return "out_of_scope";
};

export const expandQueryTokens = (text = "") => {
  const tokens = tokenize(text);
  const out = new Set(tokens);
  const norm = normalizeText(text);
  for (const [key, list] of Object.entries(SYNONYMS)) {
    if (list.some((term) => norm.includes(normalizeText(term)))) {
      out.add(normalizeText(key));
      for (const term of list) {
        for (const t of tokenize(term)) out.add(t);
      }
    }
  }
  return [...out];
};

export const hasAnyToken = (text = "", tokens = []) => {
  const norm = ` ${normalizeText(text)} `;
  return tokens.some((t) => t && norm.includes(` ${normalizeText(t)} `));
};
