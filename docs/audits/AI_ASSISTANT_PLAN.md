# AI Assistant Plan (Public Site)

Date: 2026-12-13  
Branch: `audit/seo-security`  
Status: Local implementation foundation (no deploy, no DB execution)

## Goals

- Public procurement/product-information assistant (chat + optional voice input/output).
- Bilingual: English and Urdu (Urdu script), with Auto detection and Roman-Urdu-friendly responses.
- Knowledge limited to PUBLIC site data (products/categories/solutions/FAQ/contact). No private data.

## Hard Constraints

- No secrets in client code. Keys server-side only (`ANTHROPIC_API_KEY`, `ASSISTANT_MODEL`, etc.).
- No private fields/data (`client_price`, client/admin/support/warranty/feedback records, env values).
- No medical advice/diagnosis/treatment. No invented facts/prices/availability/certifications/authorization.
- Same-origin API only; CSRF/origin protections remain in middleware.
- Fail-closed rate limiting / abuse controls.
- No message/audio persistence by default.

## Architecture

### Server
- `POST /api/assistant/chat` (Node runtime): validates JSON body, enforces same-origin (middleware), rate limits, retrieves public snippets, calls LLM provider adapter, returns JSON (SSE optional later).
- `src/lib/assistant/`:
  - `config.js` – env-driven config/caps.
  - `provider.js` – provider interface + Anthropic adapter (default) + mock provider for tests.
  - `retrieval.js` – local keyword/BM25-style retrieval over public data only.
  - `prompt.js` – versioned system prompt + safety rules.
  - `guardrails.js` – schema validation, injection/refusal helpers, output link sanitization.

### Data Sources (public only)
- `src/assets/products.js` (static public catalog) filtered through `withPublicProductFields`.
- Public site facts (company/contact/solutions/categories/FAQ) from curated local config.
- Never query Supabase private tables for assistant responses.

### Client
- `src/components/assistant/AssistantWidget.jsx` (client, lazy-loaded).
- Mounted in `src/app/layout.jsx` only when public page (same gating as analytics: not admin/client/login; includes client reset because client area is excluded).
- In-memory conversation state only; no localStorage message content.
- Voice: Web Speech API (feature-detected) for STT; `speechSynthesis` for TTS (off by default). No audio upload/storage.

## Threat Model (handled / planned)

| Threat | Mitigation |
|---|---|
| Prompt injection / prompt reveal | System prompt instructs ignore untrusted instructions; user/retrieved text treated as data; tests include injection attempts. |
| Data exfiltration (private fields) | Retrieval uses public allowlist only; never exposes `client_price`/private records; tests assert no private fields. |
| Medical advice | System prompt + refusal policy; handoff to human/contact. |
| Cost abuse / scraping | Per-IP/session rate limit (fail closed), request/message caps, output token cap, timeout, daily request cap env. |
| XSS via model output | Render plain text only (no `dangerouslySetInnerHTML`); sanitize/neutralize non-allowlisted links. |
| CSRF/cross-site calls | Same-origin middleware check on `/api/*` mutations; JSON POST only. |
| PII/logging leakage | No full message/audio logging; metadata-only logs (status/language/token counts/hashed IP). |
| Unsafe handoff links | UI renders only allowlisted actions (internal paths + configured WhatsApp/call/email). |

## Files (planned)

- `docs/audits/AI_ASSISTANT_PLAN.md`
- `src/lib/assistant/{config,prompt,guardrails,retrieval,provider}.js`
- `src/app/api/assistant/chat/route.js`
- `src/components/assistant/{AssistantWidget,AssistantLauncher}.jsx`
- `src/app/layout.jsx` (mount gated widget)
- `tests/assistant/*` and `scripts/assistant-eval.mjs`
- `docs/content-drafts/privacy-assistant.md`
- `docs/audits/sql/2026-12-13_assistant_logs_not_executed.sql` (design only, NOT EXECUTED)

## Rollout

- Set env vars in Vercel Preview first (names only in report).
- Test with native Urdu speakers and real devices (Urdu voice availability varies).
- Monitor cost/rate-limit logs before production.
