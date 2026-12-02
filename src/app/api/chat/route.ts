import { NextResponse } from "next/server";
import { offlineReply, systemPrompt } from "@/lib/persona";
import { rateLimit } from "@/lib/rate";

export const runtime = "nodejs";
type Msg = { role: "user" | "assistant"; content: string };
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function clean(body: unknown): Msg[] {
  const list = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(list)) return [];
  return list
    .filter((m): m is Msg => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }))
    .slice(-8);
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`chat:${ip}`, 20, 10 * 60_000)) return NextResponse.json({ error: "Too many messages. Try again in a few minutes." }, { status: 429 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const msgs = clean(body);
  const last = msgs[msgs.length - 1];
  if (!last || last.role !== "user") return NextResponse.json({ error: "Send a question first." }, { status: 400 });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ reply: offlineReply(last.content), offline: true });
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt() }] },
        contents: msgs.map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 800, temperature: 0.6 },
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    const text = (j?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("").trim();
    if (!text) throw new Error("empty");
    return NextResponse.json({ reply: text });
  } catch {
    return NextResponse.json({ reply: offlineReply(last.content), offline: true });
  }
}
