"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

const STARTERS = {
  en: [
    "Which ultrasound systems are available?",
    "Do you offer PACS or DICOM solutions?",
    "How can I request a quote?"
  ],
  ur: [
    "کون سے الٹراساؤنڈ سسٹمز دستیاب ہیں؟",
    "کیا آپ PACS یا DICOM حل فراہم کرتے ہیں؟",
    "میں کوٹیشن کیسے حاصل کر سکتا/سکتی ہوں؟"
  ]
};

const UI = {
  en: {
    title: "Biozaz Assistant",
    subtitle: "Product & procurement help",
    placeholder: "Ask about products, PACS/DICOM, or quotes...",
    send: "Send",
    close: "Close assistant",
    open: "Open Biozaz assistant",
    lang: "Language",
    auto: "Auto",
    en: "English",
    ur: "Urdu",
    listening: "Listening...",
    mic: "Voice input",
    stopMic: "Stop listening",
    tts: "Read replies",
    stopTts: "Stop reading",
    notice: "AI assistant. May make mistakes. Not medical advice. Do not share patient or sensitive personal data.",
    privacy: "Privacy policy",
    thinking: "Thinking...",
    error: "Something went wrong. Please try again or contact Biozaz.",
    rateLimited: "Too many requests right now. Please wait a moment and try again, or contact Biozaz directly.",
    unavailable: "The assistant is temporarily unavailable. Please try again later or contact Biozaz directly."
  },
  ur: {
    title: "Biozaz اسسٹنٹ",
    subtitle: "مصنوعات اور خریداری میں مدد",
    placeholder: "مصنوعات، PACS/DICOM، یا کوٹیشن کے بارے میں پوچھیں...",
    send: "بھیجیں",
    close: "اسسٹنٹ بند کریں",
    open: "Biozaz اسسٹنٹ کھولیں",
    lang: "زبان",
    auto: "آٹو",
    en: "English",
    ur: "اردو",
    listening: "سن رہا ہے...",
    mic: "آواز سے لکھیں",
    stopMic: "سننا بند کریں",
    tts: "جوابات پڑھیں",
    stopTts: "پڑھنا بند کریں",
    notice: "یہ AI اسسٹنٹ ہے، غلطی ہو سکتی ہے۔ یہ طبی مشورہ نہیں ہے۔ مریض یا حساس ذاتی معلومات شیئر نہ کریں۔",
    privacy: "پرائیویسی پالیسی",
    thinking: "سوچ رہا ہے...",
    error: "کچھ غلط ہو گیا۔ دوبارہ کوشش کریں یا Biozaz سے رابطہ کریں۔",
    rateLimited: "اس وقت بہت زیادہ درخواستیں موصول ہو رہی ہیں۔ براہِ کرم تھوڑی دیر بعد دوبارہ کوشش کریں یا براہِ راست Biozaz سے رابطہ کریں۔",
    unavailable: "اسسٹنٹ اس وقت عارضی طور پر دستیاب نہیں ہے۔ بعد میں دوبارہ کوشش کریں یا براہِ راست Biozaz سے رابطہ کریں۔"
  }
};

const makeId = () => Math.random().toString(36).slice(2, 10);

const getSpeechRecognition = () => {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

const pickVoice = (lang) => {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices?.() || [];
  const want = lang === "ur" ? ["ur-pk", "ur"] : ["en-pk", "en-us", "en-gb", "en"];
  for (const prefix of want) {
    const found = voices.find((v) => String(v.lang || "").toLowerCase().startsWith(prefix));
    if (found) return found;
  }
  return null;
};

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [langMode, setLangMode] = useState("auto"); // auto|en|ur
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [sessionId] = useState(() => makeId());
  const panelRef = useRef(null);
  const listRef = useRef(null);
  const recognitionRef = useRef(null);

  const activeLang = langMode === "ur" ? "ur" : "en";
  const t = UI[activeLang];
  const dir = activeLang === "ur" ? "rtl" : "ltr";

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading, open]);

  // Urdu font is provided via next/font CSS variable (--font-urdu) loaded in layout.

  const canUseSpeech = useMemo(() => Boolean(getSpeechRecognition()), []);

  const stopTts = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
  };

  const speak = (text) => {
    if (!ttsEnabled || typeof window === "undefined" || !window.speechSynthesis) return;
    const utter = new SpeechSynthesisUtterance(String(text || "").slice(0, 1200));
    const targetLang = activeLang === "ur" ? "ur-PK" : "en-US";
    utter.lang = targetLang;
    const voice = pickVoice(activeLang);
    if (activeLang === "ur" && !voice) return; // no wrong-language voice
    if (voice) utter.voice = voice;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const startListening = () => {
    const SR = getSpeechRecognition();
    if (!SR || listening) return;
    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = activeLang === "ur" ? "ur-PK" : "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript || "";
        if (event.results[i].isFinal) finalText += chunk;
        else interim += chunk;
      }
      setInput((prev) => (finalText ? `${prev ? prev + " " : ""}${finalText}`.trim() : (prev || interim)));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
    setTimeout(() => { try { rec.stop(); } catch {} }, 10000);
  };

  const stopListening = () => {
    try { recognitionRef.current?.stop(); } catch {}
    setListening(false);
  };

  const send = async (text) => {
    const content = String(text ?? input).trim();
    if (!content || loading) return;
    setError("");
    setInput("");
    const nextMessages = [...messages, { role: "user", content }].slice(-12);
    setMessages(nextMessages);
    setLoading(true);
    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: langMode,
          sessionId,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content }))
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = res.status === 429 ? t.rateLimited : (res.status === 503 ? t.unavailable : t.error);
        const fallbackActions = [
          { type: "link", label: "Request a quote", href: "/quote" },
          { type: "link", label: "WhatsApp", href: "https://wa.me/923364446339" },
          { type: "link", label: "Email", href: "mailto:info@biozaz.com" }
        ];
        setMessages((prev) => [...prev, { role: "assistant", content: msg, actions: Array.isArray(data?.actions) && data.actions.length ? data.actions : fallbackActions, sources: [] }]);
        return;
      }
      const reply = typeof data?.reply === "string" ? data.reply : t.error;
      const assistantMsg = { role: "assistant", content: reply, actions: Array.isArray(data?.actions) ? data.actions : [], sources: Array.isArray(data?.sources) ? data.sources : [] };
      setMessages((prev) => [...prev, assistantMsg]);
      speak(reply);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: t.error, actions: [{ type: "link", label: "WhatsApp", href: "https://wa.me/923364446339" }, { type: "link", label: "Request a quote", href: "/quote" }], sources: [] }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-clarity-mask="true">
      <button
        type="button"
        aria-label={t.open}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-24 right-5 z-50 rounded-full bg-brand-navy px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#163A5A] focus:outline-none focus:ring-2 focus:ring-brand-teal focus:ring-offset-2"
      >
        {open ? "×" : "AI"}
      </button>

      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={t.title}
          dir={dir}
          lang={activeLang === "ur" ? "ur" : "en"}
          className="fixed bottom-40 right-5 z-50 flex w-[min(92vw,24rem)] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
          style={activeLang === "ur" ? { fontFamily: "var(--font-urdu), 'Noto Sans Arabic', serif" } : undefined}
        >
          <div className="border-b border-line bg-brand-navy px-4 py-3 text-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{t.title}</p>
                <p className="text-xs text-slate-200">{t.subtitle}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded px-2 py-1 text-sm hover:bg-white/10" aria-label={t.close}>✕</button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-200">{t.lang}:</span>
              {["auto", "en", "ur"].map((l) => (
                <button key={l} type="button" onClick={() => setLangMode(l)} className={`rounded-full px-2 py-1 ${langMode === l ? "bg-white text-brand-navy" : "bg-white/10 text-white"}`}>
                  {t[l]}
                </button>
              ))}
            </div>
          </div>

          <div ref={listRef} className="max-h-80 space-y-3 overflow-y-auto px-3 py-3" aria-live="polite">
            {messages.length === 0 ? (
              <div className="space-y-2">
                <p className="text-xs leading-5 text-muted">{t.notice}</p>
                <div className="flex flex-wrap gap-2">
                  {(STARTERS[activeLang] || STARTERS.en).map((s) => (
                    <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-line bg-canvas px-3 py-2 text-left text-xs text-ink hover:border-brand-teal/40">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-6 ${m.role === "user" ? "bg-brand-navy text-white" : "bg-canvas text-ink border border-line"}`}>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {Array.isArray(m.actions) && m.actions.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.actions.map((a) => (
                        <Link key={`${a.href}-${a.label}`} href={a.href} className="rounded-full border border-brand-teal/30 bg-white px-2 py-1 text-xs font-medium text-brand-teal hover:bg-brand-mist">
                          {a.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                  {Array.isArray(m.suggestions) && m.suggestions.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.suggestions.map((sg, si) => (
                        <button key={si} type="button" onClick={() => send(sg)} className="rounded-full border border-line bg-white px-2 py-1 text-xs text-ink hover:border-brand-teal/40">
                          {sg}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {loading ? <p className="text-xs text-muted">{t.thinking}</p> : null}
            {error ? <p className="text-xs text-red-600">{error}</p> : null}
          </div>

          <div className="border-t border-line p-3">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <button type="button" onClick={listening ? stopListening : startListening} disabled={!canUseSpeech} className="rounded-md border border-line px-2 py-1 text-xs text-ink disabled:opacity-50">
                {listening ? t.stopMic : t.mic}
              </button>
              <button type="button" onClick={() => { if (ttsEnabled) stopTts(); setTtsEnabled((v) => !v); }} className="rounded-md border border-line px-2 py-1 text-xs text-ink">
                {ttsEnabled ? t.stopTts : t.tts}
              </button>
              {listening ? <span className="text-xs text-brand-teal">{t.listening}</span> : null}
            </div>
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={2}
                maxLength={1200}
                placeholder={t.placeholder}
                className="min-h-[44px] flex-1 rounded-md border border-line px-3 py-2 text-sm text-ink"
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              />
              <button type="button" onClick={() => send()} disabled={loading || !input.trim()} className="min-h-[44px] rounded-md bg-brand-teal px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {t.send}
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-4 text-muted">
              {t.notice} <Link href="/privacy" className="underline underline-offset-2">{t.privacy}</Link>
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
