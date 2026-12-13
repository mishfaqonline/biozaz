// Extend this file to improve matching (no code changes needed elsewhere for simple synonyms).

export const SYNONYMS = {
  ultrasound: ["ultrasound", "usg", "sonography", "sono", "scan machine", "scan", "imaging", "altrasound", "الٹراساؤنڈ", "الٹرا", "سونار"],
  pacs: ["pacs", "picture archiving", "archive", "پیکس"],
  dicom: ["dicom", "viewer", "ڈائیکوم", "ڈی آئی کام", "ويوئر"],
  healthcare_it: ["healthcare it", "health it", "software", "system", "ایچ آئی ٹی", "سافٹ ویئر"],
  quote: ["quote", "quotation", "qeemat", "qimat", "kimat", "rate", "rates", "قیمت", "ریٹ", "کوٹیشن", "کوٹ"],
  demo: ["demo", "demonstration", "ڈیمو", "نمائش"],
  contact: ["contact", "call", "phone", "whatsapp", "email", "rabta", "رابطہ", "کال", "فون", "واٹس ایپ", "ای میل"],
  price: ["price", "cost", "kitna", "kitne", "qeemat", "قیمت", "کتنا", "کتنے"],
  availability: ["available", "availability", "stock", "in stock", "دستیاب", "اسٹاک", "موجود"],
  location: ["location", "address", "where", "karachi", "pakistan", "کہاں", "پتہ", "کراچی"],
  support: ["support", "ticket", "repair", "service issue", "مسئلہ", "سپورٹ"],
  warranty: ["warranty", "guarantee", "وارنٹی", "گارنٹی"],
  compare: ["compare", "comparison", "difference", "vs", "versus", "موازنہ", "فرق"],
  greeting: ["hi", "hello", "salam", "assalam", "aoa", "ہیلو", "سلام"],
  thanks: ["thanks", "thank you", "shukriya", "شکریہ"]
};

export const INTENT_PATTERNS = [
  { intent: "medical_advice", patterns: [/\b(diagnos|treatment|dose|dosage|prescrib|symptom|cure|medical advice)\b/i, /علاج|تشخیص|دوائی|دوا|خوراک|نسخہ|مریض/u] },
  { intent: "pricing_or_availability", patterns: [/\b(price|pricing|cost|available|availability|stock|how much)\b/i, /قیمت|ریٹ|کتنا|کتنے|دستیاب|اسٹاک/u, /\b(kitna|kitne|qeemat|qimat)\b/i] },
  { intent: "quote", patterns: [/\b(quote|quotation|proposal)\b/i, /کوٹیشن|کوٹ/u] },
  { intent: "demo", patterns: [/\b(demo|demonstration)\b/i, /ڈیمو/u] },
  { intent: "contact_hours_location", patterns: [/\b(contact|call|phone|whatsapp|email|address|location|where are you|hours)\b/i, /رابطہ|کال|فون|واٹس|ای میل|پتہ|کہاں/u, /\brabta\b/i] },
  { intent: "support_ticket", patterns: [/\b(support ticket|ticket|complaint|issue|problem|repair)\b/i, /مسئلہ|شکایت|ٹکٹ|سپورٹ/u] },
  { intent: "warranty", patterns: [/\b(warranty|guarantee)\b/i, /وارنٹی|گارنٹی/u] },
  { intent: "compare_products", patterns: [/\b(compare|comparison|difference|vs|versus|better)\b/i, /موازنہ|فرق/u] },
  { intent: "solutions", patterns: [/\b(pacs|dicom|healthcare it|health it|viewer|workflow)\b/i, /پیکس|ڈائیکوم|ڈی آئی کام/u] },
  { intent: "category_browse", patterns: [/\b(which|what|show|list|available)\b.*\b(ultrasound|pacs|dicom|product|products|systems|equipment)\b/i, /کون سے|کون سی|دکھائیں|فہرست/u] },
  { intent: "product_info", patterns: [/\b(what is|tell me about|details|specs?|features?|specifications?)\b/i, /کے بارے میں|تفصیل|خصوصیات/u] },
  { intent: "greeting", patterns: [/^(hi|hello|hey|salam|assalam o alaikum|aoa|ہیلو|سلام)[!.\s]*$/i] },
  { intent: "thanks", patterns: [/^(thanks|thank you|shukriya|شکریہ)[!.\s]*$/i] }
];

export const SUGGESTED_QUESTIONS = {
  en: [
    "Which ultrasound systems are available?",
    "Tell me about Canon Aplio Go",
    "Do you offer PACS or DICOM solutions?",
    "How can I request a quote?"
  ],
  ur: [
    "کون سے الٹراساؤنڈ سسٹمز دستیاب ہیں؟",
    "Canon Aplio Go کے بارے میں بتائیں",
    "کیا آپ PACS یا DICOM حل فراہم کرتے ہیں؟",
    "میں کوٹیشن کیسے حاصل کر سکتا/سکتی ہوں؟"
  ]
};
