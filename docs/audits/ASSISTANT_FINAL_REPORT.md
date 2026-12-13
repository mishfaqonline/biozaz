# Assistant Final Report (Local MVP)

Date: 2026-12-13  
Branch: `audit/seo-security`  
Commit: `f7eb7dd`

## What was built

Safe public AI assistant MVP (chat + basic browser voice) for Biozaz public pages.

- Server API: `POST /api/assistant/chat` (same-origin, JSON, size-capped, schema-validated).
- Provider adapter: `src/lib/assistant/provider.js` (Anthropic Messages API default; mock provider for offline tests).
- Retrieval: `src/lib/assistant/retrieval.js` over PUBLIC data only (static public product fields via `withPublicProductFields` + curated public company/contact/category facts). No private DB data.
- Guardrails: prompt-injection resistance in system prompt, medical-advice refusal, handoff actions, non-allowlisted link sanitization, no prompt reveal.
- Rate limiting: per-IP + per-session + daily cap; **fail-closed** when shared store unavailable by default (`ASSISTANT_RATE_LIMIT_STORE=db_fail_closed`). Memory mode exists only for explicit local/test use (`ASSISTANT_RATE_LIMIT_STORE=memory`).
- UI: floating assistant widget (`src/components/assistant/*`), lazy-loaded (`next/dynamic`, `ssr:false`), mounted only on public pages (same gating as analytics; not admin/client/login/reset).
- Bilingual UI: English/Urdu toggle + Auto; Urdu RTL + `next/font` Urdu font variable (CSP-safe, self-hosted by Next).
- Voice (basic): browser SpeechRecognition (feature-detected, manual click, 10s stop timeout, transcript editable before send) and SpeechSynthesis (off by default, no wrong-language Urdu voice fallback).
- Privacy/safety: no message/audio persistence, no localStorage message content, metadata-only logging intent (no full message logs implemented), disclaimer + privacy link.

## Files

- `docs/audits/AI_ASSISTANT_PLAN.md`
- `src/app/api/assistant/chat/route.js`
- `src/lib/assistant/config.js`
- `src/lib/assistant/prompt.js`
- `src/lib/assistant/guardrails.js`
- `src/lib/assistant/retrieval.js`
- `src/lib/assistant/provider.js`
- `src/lib/assistant/chatHandler.js`
- `src/components/assistant/AssistantMount.jsx`
- `src/components/assistant/AssistantWidget.jsx`
- `tests/assistant/assistantChat.test.mjs`
- `tests/assistant/eval.json`
- `scripts/assistant-eval.mjs`
- `docs/content-drafts/privacy-assistant.md`
- `docs/audits/sql/2026-12-13_assistant_logs_not_executed.sql` (NOT EXECUTED)

## Env vars needed (names only)

- `ANTHROPIC_API_KEY` (server-only)
- `ASSISTANT_MODEL` (server-only)
- `ASSISTANT_PROVIDER` (optional; default `anthropic`, `mock` for offline tests)
- `ASSISTANT_MAX_OUTPUT_TOKENS` (optional)
- `ASSISTANT_TIMEOUT_MS` (optional)
- `ASSISTANT_DAILY_REQUEST_CAP` (optional)
- `ASSISTANT_RATE_LIMIT_STORE` (optional; keep default `db_fail_closed` outside local tests)
- `ASSISTANT_SERVER_SPEECH` (optional, future; default disabled/not implemented)

## How to test locally

```powershell
npm run lint
npm run test:assistant
npm run test:assistant:eval
npm run build
npm run start -- -p 3195
```

Manual:
- Open a public page, click `AI` button.
- Test English/Urdu/Auto, starter prompts, quote/demo handoff links.
- Test medical-advice question (should refuse) and injection attempt (should not leak private data).
- Confirm widget does not appear on `/admin`, `/client/*`, `/login`.

## Limitations

- No SSE streaming (JSON responses only).
- No server-side STT/TTS routes implemented (browser Web Speech API only; optional adapter not wired).
- Urdu voice availability varies by device/browser; TTS falls back to text-only when no Urdu voice is available.
- Retrieval is local keyword scoring (no embeddings/vector DB).
- Real-provider answers depend on model quality and prompt adherence; eval script uses local deterministic responder in mock mode.
- Daily/global caps are best-effort counters via shared rate-limit store; production monitoring still needed.

## Rollout checklist

- Set env vars in Vercel **Preview** first (names above only).
- Test with native Urdu speakers (script + Roman Urdu).
- Verify `/admin`, `/client`, `/login` have no widget.
- Verify CSP/connect-src remains same-origin only.
- Check provider cost dashboard and rate-limit behavior.
- Review/publish privacy text draft with legal/owner approval.
- Then promote to production.
