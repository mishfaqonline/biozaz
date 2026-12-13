# Assistant Self-Hosted LLM (Optional, OFF by default)

## Default (recommended now)
- `ASSISTANT_PROVIDER` unset => **retrieval** provider (no API key, no external service).
- Works from public site data only.

## Optional: Ollama / OpenAI-compatible local model
Set env vars (server-side only):
- `ASSISTANT_PROVIDER=ollama`
- `ASSISTANT_LLM_BASE_URL=http://127.0.0.1:11434` (example)
- `ASSISTANT_MODEL=<model-name>`

Behavior:
- Used only to reword answers from retrieved public snippets.
- System prompt instructs: answer only from context.
- Timeout enforced (`ASSISTANT_TIMEOUT_MS`).
- Output validation blocks non-allowlisted URLs and numbers/spec tokens not present in retrieved context.
- On any error/timeout/validation failure, handler falls back to retrieval answer.

## Cautions
- Small CPU VPS will be slow; set conservative timeout.
- Urdu quality must be tested with native speakers before enabling.
- Do not expose the model endpoint publicly.
- Keep rate limits fail-closed and daily cap enabled.
- Anthropic adapter remains available but is not required.
