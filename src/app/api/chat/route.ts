import { NextResponse } from "next/server";
import { offlineReply, systemPrompt } from "@/lib/persona";
import { guardRequest } from "@/lib/guard";

export const runtime = "nodejs";
export const maxDuration = 60;

type Msg = { role: "user" | "assistant"; content: string };
const MAX_MESSAGES = 16, MAX_CHARS = 4000, MAX_TOTAL = 16000, MAX_OUT = 2048, MODEL_TIMEOUT_MS = 10000;
const env = (...keys: string[]) => { for (const k of keys) { const v = process.env[k]?.trim().replace(/^["']|["']$/g, ""); if (v) return v; } return ""; };
// Accept the common names people give the Gemini key on Vercel, so a different name never silently disables the bot.
const geminiKey = () => env("GEMINI_API_KEY", "GOOGLE_API_KEY", "GOOGLE_GENERATIVE_AI_API_KEY", "GEMINI_KEY", "GOOGLE_GEMINI_API_KEY");

function cleanMessages(body: unknown): Msg[] {
  const list = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(list)) return [];
  const msgs = list
    .filter((m): m is Msg => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim() !== "")
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    .slice(-MAX_MESSAGES);
  let total = 0;
  return msgs.reverse().filter((m) => (total += m.content.length) <= MAX_TOTAL).reverse();
}

/**
 * Generic SSE → plain-text re-streamer. `pick` turns one JSON event into text.
 * The first chunk is awaited before we answer, so a provider that fails mid-handshake can still fall through to the next one.
 */
async function sseText(upstream: Response, pick: (j: unknown) => string): Promise<ReadableStream<Uint8Array> | null> {
  const reader = upstream.body!.getReader();
  const dec = new TextDecoder(), enc = new TextEncoder();
  let buf = "";
  const pending: string[] = [];
  const drain = (final = false) => {
    const events = buf.split(/\r?\n\r?\n/); buf = final ? "" : events.pop() ?? "";
    for (const ev of events) for (const line of ev.split(/\r?\n/)) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try { const t = pick(JSON.parse(data)); if (t) pending.push(t); } catch { /* skip malformed event */ }
    }
  };
  // Read until the first real text arrives (or the stream ends empty → treat as failure).
  for (;;) {
    const { done, value } = await reader.read();
    if (done) { drain(true); break; }
    buf += dec.decode(value, { stream: true }); drain();
    if (pending.length) break;
  }
  if (!pending.length) return null;
  return new ReadableStream<Uint8Array>({
    start(ctrl) { for (const t of pending.splice(0)) ctrl.enqueue(enc.encode(t)); },
    async pull(ctrl) {
      try {
        const { done, value } = await reader.read();
        if (done) { drain(true); for (const t of pending.splice(0)) ctrl.enqueue(enc.encode(t)); ctrl.close(); return; }
        buf += dec.decode(value, { stream: true }); drain();
        for (const t of pending.splice(0)) ctrl.enqueue(enc.encode(t));
      } catch (e) { ctrl.error(e); }
    },
    cancel() { reader.cancel().catch(() => {}); },
  });
}

type Attempt = { name: string; run: () => Promise<Response>; pick: (j: unknown) => string };

const geminiPick = (j: unknown) => {
  const parts = (j as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] })?.candidates?.[0]?.content?.parts ?? [];
  return parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
};
const openaiPick = (j: unknown) => (j as { choices?: { delta?: { content?: string } }[] })?.choices?.[0]?.delta?.content ?? "";

function attempts(msgs: Msg[]): Attempt[] {
  const sys = systemPrompt();
  const list: Attempt[] = [];
  const timeout = () => AbortSignal.timeout(MODEL_TIMEOUT_MS);

  // 1) Google Gemini (free tier available at aistudio.google.com). Several model names are tried, so a retired name never breaks the bot.
  const gKey = geminiKey();
  if (gKey) {
    const models = [...new Set([env("GEMINI_MODEL"), "gemini-2.5-flash", "gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-flash-latest", "gemini-2.0-flash"].filter(Boolean))];
    for (const model of models) list.push({
      name: `gemini:${model}`, pick: geminiPick,
      run: () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
        method: "POST", signal: timeout(),
        headers: { "content-type": "application/json", "x-goog-api-key": gKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sys }] },
          contents: msgs.map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.content }] })),
          generationConfig: { maxOutputTokens: MAX_OUT },
        }),
      }),
    });
  }

  // 2) Any OpenAI-compatible API: Groq (free, very fast), OpenRouter, OpenAI…
  const oa = [
    { key: env("GROQ_API_KEY"), url: "https://api.groq.com/openai/v1/chat/completions", model: env("GROQ_MODEL") || "llama-3.3-70b-versatile", name: "groq" },
    // Groq's small model has a much larger free daily quota (≈14,400 requests/day): used when the big one is rate-limited.
    { key: env("GROQ_API_KEY"), url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.1-8b-instant", name: "groq:8b" },
    { key: env("OPENROUTER_API_KEY"), url: "https://openrouter.ai/api/v1/chat/completions", model: env("OPENROUTER_MODEL") || "openrouter/auto", name: "openrouter" },
    { key: env("OPENAI_API_KEY"), url: (env("OPENAI_BASE_URL") || "https://api.openai.com/v1") + "/chat/completions", model: env("OPENAI_MODEL") || "gpt-4o-mini", name: "openai" },
  ];
  for (const p of oa) if (p.key) list.push({
    name: p.name, pick: openaiPick,
    run: () => fetch(p.url, {
      method: "POST", signal: timeout(),
      headers: { "content-type": "application/json", authorization: `Bearer ${p.key}` },
      body: JSON.stringify({ model: p.model, stream: true, max_tokens: MAX_OUT, messages: [{ role: "system", content: sys }, ...msgs] }),
    }),
  });

  return list;
}

const STREAM_HEADERS = { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" };

/**
 * Health check for the owner: open https://your-site/api/chat in a browser.
 * It says which AI keys the server can see and what each provider answers (status code + Google's reason),
 * never the keys themselves. Use it to find out why the bot is in "limited mode" on Vercel.
 */
export async function GET() {
  const probe: Msg[] = [{ role: "user", content: "Reply with the single word: OK" }];
  const results: { provider: string; status: number | string; detail?: string }[] = [];
  for (const a of attempts(probe)) {
    try {
      const r = await a.run();
      let detail: string | undefined;
      if (!r.ok) { const t = await r.text().catch(() => ""); try { detail = JSON.parse(t)?.error?.message ?? t.slice(0, 200); } catch { detail = t.slice(0, 200); } }
      else r.body?.cancel().catch(() => {});
      results.push({ provider: a.name, status: r.status, detail });
      if (r.ok) break;
    } catch (e) { results.push({ provider: a.name, status: "network-error", detail: (e as Error).message }); }
  }
  const working = results.find((r) => r.status === 200)?.provider ?? null;
  return NextResponse.json({
    aiKeysFound: { gemini: !!geminiKey(), groq: !!env("GROQ_API_KEY"), openrouter: !!env("OPENROUTER_API_KEY"), openai: !!env("OPENAI_API_KEY") },
    working,
    verdict: working ? `AI is working via ${working}.` : results.length ? "A key is set but every provider refused it — see 'detail' (wrong/expired key, API not enabled, or quota)." : "No AI key is visible to the server. Add GEMINI_API_KEY in Vercel → Settings → Environment Variables (Production), then Redeploy.",
    results,
  }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const bad = await guardRequest(req, { name: "chat", max: 60, windowMs: 10 * 60_000, maxBytes: 80_000 });
  if (bad.error) return NextResponse.json({ error: bad.error }, { status: bad.status });
  const msgs = cleanMessages(bad.body);
  if (msgs.length === 0 || msgs[msgs.length - 1].role !== "user") return NextResponse.json({ error: "Send a question first." }, { status: 400 });

  for (const a of attempts(msgs)) {
    try {
      const res = await a.run();
      if (!res.ok || !res.body) { console.warn(`[chat] ${a.name} → HTTP ${res.status}`); res.body?.cancel().catch(() => {}); continue; }
      const stream = await sseText(res, a.pick);
      if (stream) return new Response(stream, { headers: { ...STREAM_HEADERS, "x-chat-provider": a.name.split(":")[0] } });
      console.warn(`[chat] ${a.name} → empty reply`);
    } catch (e) { console.warn(`[chat] ${a.name} failed:`, (e as Error).message); }
  }
  // No key configured, or every provider failed: answer from portfolio data so the visitor still gets something useful.
  return NextResponse.json({ reply: offlineReply(msgs[msgs.length - 1].content), offline: true, system: systemPrompt() });
}
