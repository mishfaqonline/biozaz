# Assistant Final Report (Local MVP)

Date: 2026-12-13  
Branch: `audit/seo-security`

## What was built

Public Biozaz assistant with **retrieval-first, no-API-key default** mode.

- Default provider: `retrieval` (no external API, no LLM, no key). Works from public data only.
- Optional providers (off by default): `ollama` (OpenAI-compatible local endpoint, rewording only, grounded validation + fallback), `anthropic` (existing adapter, not required).
- Server API: `POST /api/assistant/chat` (same-origin, JSON, size-capped, schema-validated).
- Retrieval/NLP: normalization (Urdu/Arabic variants, diacritics, digits), lexicon/synonyms (`src/lib/assistant/lexicon.js`), rule intent detection, BM25-style scoring, confidence threshold, follow-up last-product context.
- Answers: bilingual templates from data only (name/category/features/specs/url). No invented price/availability/cert/certification/authorization claims. Pricing/availability => handoff. Medical advice => refusal.
- Safety: retrieval provider uses lightweight in-memory per-IP/session limiting (fails open on limiter error; no DB call). Anthropic/ollama providers use shared DB limiter + daily cap (fail-closed when unavailable). Clarity mask, plain-text rendering, allowlisted links only, no provider/stack leakage.
- UI: lazy-loaded widget, public pages only, EN/UR/Auto, RTL, suggestions chips, handoff buttons on low confidence/429/503.

## Files

- `src/lib/assistant/{config,nlp,lexicon,retrieval,retrievalAnswer,provider,chatHandler,guardrails,prompt}.js`
- `src/app/api/assistant/chat/route.js`
- `src/components/assistant/{AssistantMount,AssistantWidget}.jsx`
- `tests/assistant/assistantChat.test.mjs`
- `tests/assistant/retrievalProvider.test.mjs`
- `tests/assistant/eval.json` (61 cases)
- `scripts/assistant-eval.mjs` (`--live` supported; no key/full user data printed)
- `docs/audits/AI_ASSISTANT_PLAN.md`
- `docs/audits/ASSISTANT_SELF_HOSTED.md`
- `docs/audits/PERF_ASSISTANT.md`
- `docs/content-drafts/privacy-assistant.md`
- `docs/audits/sql/2026-12-13_assistant_logs_not_executed.sql` (NOT EXECUTED)
- `docs/audits/sql/2026-12-13_assistant_rate_limit_verify_not_executed.sql` (NOT EXECUTED)

## Env vars (none required for default)

- Default: none (retrieval mode).
- Optional LLM: `ASSISTANT_PROVIDER=ollama|anthropic`, `ASSISTANT_MODEL`, `ASSISTANT_LLM_BASE_URL` (ollama), `ANTHROPIC_API_KEY` (anthropic only).
- Optional limits: `ASSISTANT_MAX_OUTPUT_TOKENS`, `ASSISTANT_TIMEOUT_MS`, `ASSISTANT_DAILY_REQUEST_CAP`.
- Keep `ASSISTANT_RATE_LIMIT_STORE` unset/default (`db_fail_closed`) outside local tests.

## How owner extends

- Add synonyms/intents: `src/lib/assistant/lexicon.js`.
- Add/edit public product facts: `src/assets/products.js` (public fields only).
- Add/edit public company/contact/category facts: `src/lib/assistant/retrievalAnswer.js` `PUBLIC_FACTS`.

## Known limitations

- No free-form generative conversation in default mode (rule/template retrieval).
- Retrieval quality depends on lexicon/data coverage; unknown questions fall back to handoff.
- Browser Urdu voice varies by device.
- Ollama/Anthropic modes are optional and need human quality/cost review.

## Owner decisions

- Confirm/expand Urdu/Roman-Urdu lexicon for local customer phrasing.
- Review privacy draft before publishing.
- Decide whether to enable optional self-hosted LLM after Urdu quality testing.
- If using `anthropic`/`ollama`, ensure `2026-12-11-auth-rate-limits.sql` is applied before production use (shared DB limiter + daily cap). Retrieval default does not require DB rate-limit SQL.
- Do not enable conversation logging (SQL design only).
