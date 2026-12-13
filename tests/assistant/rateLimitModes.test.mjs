import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const runNode = (code, env = {}) => {
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], {
    cwd: process.cwd(),
    env: { ...process.env, ...env },
    encoding: "utf8"
  });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
};

test("retrieval provider uses in-memory limiter and does not call DB", () => {
  const code = `
    process.env.ASSISTANT_PROVIDER = 'retrieval';
    process.env.ASSISTANT_RATE_LIMIT_STORE = 'db_fail_closed';
    // Make DB access explode if called.
    globalThis.__biozazCreateSupabaseServiceClient = () => { throw new Error('DB_CALLED'); };
    const mod = await import('./src/lib/assistant/chatHandler.js');
    // Monkey-patch by calling handler; if DB path is used it will fail closed due to missing supabase, not throw.
    // Better: directly verify retrieval limiter mode.
    const r = await mod.checkRetrievalRateLimits({ ip: '1.1.1.1', sessionId: 's1' });
    console.log(JSON.stringify(r));
  `;
  const r = runNode(code);
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /"ok":true/);
  assert.match(r.stdout, /"mode":"memory"/);
});

test("retrieval provider chat path works without DB (no DB call)", () => {
  const code = `
    process.env.ASSISTANT_PROVIDER = 'retrieval';
    process.env.ASSISTANT_RATE_LIMIT_STORE = 'db_fail_closed';
    // force createSupabaseServiceClient to throw if imported/used
    const orig = await import('./src/lib/supabase/server.js');
    // We can't replace ESM exports, but we can ensure no DB is needed by running handler with no SUPABASE env.
    delete process.env.SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const { handleAssistantChat } = await import('./src/lib/assistant/chatHandler.js');
    const res = await handleAssistantChat({
      ip: '2.2.2.2',
      body: { language: 'en', sessionId: 's1', messages: [{ role: 'user', content: 'hello' }] },
      products: [{ id:1, slug:'canon-aplio-go', name:'Canon Aplio Go', category:'Ultrasound', metaDescription:'Portable ultrasound', features:['SMI'], specs:{display:'17-inch'} }]
    });
    console.log(JSON.stringify({ status: res.status, provider: res.json?.meta?.provider, hasReply: typeof res.json?.reply === 'string' }));
  `;
  const r = runNode(code);
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /"status":200/);
  assert.match(r.stdout, /"provider":"retrieval"/);
  assert.match(r.stdout, /"hasReply":true/);
});

test("anthropic provider fails closed when DB limiter unavailable", () => {
  const code = `
    process.env.ASSISTANT_PROVIDER = 'anthropic';
    process.env.ANTHROPIC_API_KEY = 'test-key';
    process.env.ASSISTANT_MODEL = 'test-model';
    process.env.ASSISTANT_RATE_LIMIT_STORE = 'db_fail_closed';
    delete process.env.SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const { handleAssistantChat } = await import('./src/lib/assistant/chatHandler.js');
    const res = await handleAssistantChat({
      ip: '3.3.3.3',
      body: { language: 'en', sessionId: 's2', messages: [{ role: 'user', content: 'hello' }] },
      products: []
    });
    console.log(JSON.stringify({ status: res.status, error: res.json?.error || null }));
  `;
  const r = runNode(code);
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /"status":503/);
});

test("ollama provider fails closed when DB limiter unavailable", () => {
  const code = `
    process.env.ASSISTANT_PROVIDER = 'ollama';
    process.env.ASSISTANT_LLM_BASE_URL = 'http://127.0.0.1:11434';
    process.env.ASSISTANT_MODEL = 'test-model';
    process.env.ASSISTANT_RATE_LIMIT_STORE = 'db_fail_closed';
    delete process.env.SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const { handleAssistantChat } = await import('./src/lib/assistant/chatHandler.js');
    const res = await handleAssistantChat({
      ip: '4.4.4.4',
      body: { language: 'en', sessionId: 's3', messages: [{ role: 'user', content: 'hello' }] },
      products: []
    });
    console.log(JSON.stringify({ status: res.status, error: res.json?.error || null }));
  `;
  const r = runNode(code);
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /"status":503/);
});
