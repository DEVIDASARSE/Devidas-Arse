import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const sendMail = vi.hoisted(() => vi.fn());
vi.mock("nodemailer", () => ({ default: { createTransport: () => ({ sendMail }) } }));
import { POST as contact } from "../src/app/api/contact/route";
import { POST as chat } from "../src/app/api/chat/route";

let n = 0;
const req = (path: string, body: unknown, over: Record<string, string> = {}, raw?: string) =>
  new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", host: "localhost", origin: "http://localhost", "x-forwarded-for": `10.0.0.${++n}`, ...over },
    body: raw ?? JSON.stringify(body),
  });
const form = { name: "Asha", email: "asha@example.com", budget: "Not sure yet", message: "I need a portfolio site.", topic: "dev", elapsed: 5000 };
const fetchMock = vi.fn();

beforeEach(() => { vi.stubGlobal("fetch", fetchMock); fetchMock.mockReset(); delete process.env.RESEND_API_KEY; delete process.env.GEMINI_API_KEY; delete process.env.GMAIL_USER; delete process.env.GMAIL_APP_PASSWORD; sendMail.mockReset(); });
afterEach(() => vi.unstubAllGlobals());

describe("POST /api/contact", () => {
  it("drops honeypot and too-fast submissions without calling the provider", async () => {
    process.env.RESEND_API_KEY = "k";
    expect((await contact(req("/api/contact", { ...form, website: "spam" }))).status).toBe(200);
    expect((await contact(req("/api/contact", { ...form, elapsed: 200 }))).status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("rejects invalid input, wrong content type, cross-origin and oversized bodies", async () => {
    expect((await contact(req("/api/contact", { ...form, email: "nope" }))).status).toBe(400);
    expect((await contact(req("/api/contact", form, { "content-type": "text/plain" }))).status).toBe(415);
    expect((await contact(req("/api/contact", form, { origin: "https://evil.example" }))).status).toBe(403);
    expect((await contact(req("/api/contact", form, {}, "x".repeat(20_000)))).status).toBe(413);
  });
  it("sends through Gmail SMTP when GMAIL_USER and GMAIL_APP_PASSWORD are set", async () => {
    process.env.GMAIL_USER = "owner@gmail.com"; process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
    sendMail.mockResolvedValue({ messageId: "1" });
    const res = await contact(req("/api/contact", { ...form, name: "Eve\nBcc: x@y.z" }));
    expect(res.status).toBe(200);
    const m = sendMail.mock.calls[0][0];
    expect(m.to).toBe("owner@gmail.com"); expect(m.replyTo).toBe(form.email); expect(m.subject).not.toMatch(/\n/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("falls back to Resend when Gmail SMTP fails", async () => {
    process.env.GMAIL_USER = "owner@gmail.com"; process.env.GMAIL_APP_PASSWORD = "bad";
    sendMail.mockRejectedValue(new Error("Invalid login"));
    expect((await contact(req("/api/contact", form))).status).toBe(503); // no Resend key → browser fallbacks take over
  });
  it("returns 503 when email is not configured", async () => expect((await contact(req("/api/contact", form))).status).toBe(503));
  it("never reports success unless the provider accepted the email", async () => {
    process.env.RESEND_API_KEY = "k";
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 500 }));
    expect((await contact(req("/api/contact", form))).status).toBe(502);
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 200 })); // 200 but no message id
    expect((await contact(req("/api/contact", form))).status).toBe(502);
    fetchMock.mockRejectedValueOnce(new Error("network"));
    expect((await contact(req("/api/contact", form))).status).toBe(502);
  });
  it("sends an escaped email and succeeds when the provider returns an id", async () => {
    process.env.RESEND_API_KEY = "secret";
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ id: "abc" }), { status: 200 }));
    const res = await contact(req("/api/contact", { ...form, name: "<b>Eve</b>\nBcc: x@y.z", message: "<script>alert(1)</script> hello" }));
    expect(res.status).toBe(200);
    const [, init] = fetchMock.mock.calls[0];
    const sent = JSON.parse(init.body);
    expect(init.headers.Authorization).toBe("Bearer secret");
    expect(sent.subject).not.toMatch(/[\r\n]/);
    expect(sent.html).not.toContain("<script>");
    expect(sent.reply_to).toBe("asha@example.com");
  });
});

const sse = (...texts: string[]) => new Response(texts.map((t) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] })}\n\n`).join(""), { status: 200 });
const ask = (messages: unknown) => chat(req("/api/chat", { messages }));

describe("POST /api/chat", () => {
  it("answers from site data when no key is configured", async () => {
    const j = await (await ask([{ role: "user", content: "what projects has he built?" }])).json();
    expect(j.offline).toBe(true); expect(j.reply).toContain("JobInfo MP");
    expect(j.system).toContain("You are the AI assistant on the portfolio website");
  });
  it("requires a final user message", async () => {
    expect((await ask([])).status).toBe(400);
    expect((await ask([{ role: "assistant", content: "hi" }])).status).toBe(400);
  });
  it("streams Gemini text, hides thoughts, keeps the key in a header and sends no sampling params", async () => {
    process.env.GEMINI_API_KEY = "K123";
    fetchMock.mockResolvedValueOnce(new Response(`data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: "secret thinking", thought: true }, { text: "Hel" }] } }] })}\n\ndata: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: "lo!" }] } }] })}\n\n`));
    const res = await ask([{ role: "user", content: "hi" }]);
    expect(await res.text()).toBe("Hello!");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).not.toContain("K123"); expect(init.headers["x-goog-api-key"]).toBe("K123");
    const body = JSON.parse(init.body);
    expect(body.generationConfig.temperature).toBeUndefined(); expect(body.generationConfig.maxOutputTokens).toBeLessThanOrEqual(2048);
    expect(JSON.stringify(body)).not.toContain("K123");
  });
  it("limits history to the last 16 messages", async () => {
    process.env.GEMINI_API_KEY = "K"; fetchMock.mockResolvedValueOnce(sse("ok"));
    await ask(Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` })).concat([{ role: "user", content: "last" }]));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).contents.length).toBeLessThanOrEqual(16);
  });
  it("falls back to a second model when the first is unavailable", async () => {
    process.env.GEMINI_API_KEY = "K";
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 404 })).mockResolvedValueOnce(sse("fallback ok"));
    expect(await (await ask([{ role: "user", content: "hi" }])).text()).toBe("fallback ok");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it("still answers (from site data) when every provider is out of quota", async () => {
    process.env.GEMINI_API_KEY = "K"; fetchMock.mockResolvedValue(new Response("{}", { status: 429 }));
    const res = await ask([{ role: "user", content: "what projects has he built?" }]);
    expect(res.status).toBe(200); const j = await res.json(); expect(j.offline).toBe(true); expect(j.reply).toContain("JobInfo MP");
  });
  it("uses an OpenAI-compatible provider (e.g. Groq) when that key is set", async () => {
    delete process.env.GEMINI_API_KEY; process.env.GROQ_API_KEY = "G";
    fetchMock.mockResolvedValueOnce(new Response(`data: ${JSON.stringify({ choices: [{ delta: { content: "Hi " } }] })}\n\ndata: ${JSON.stringify({ choices: [{ delta: { content: "there" } }] })}\n\ndata: [DONE]\n\n`));
    expect(await (await ask([{ role: "user", content: "hi" }])).text()).toBe("Hi there");
    expect(String(fetchMock.mock.calls[0][0])).toContain("api.groq.com");
    delete process.env.GROQ_API_KEY;
  });
});

describe("offline replies", () => {
  it("answer general questions honestly and keep portfolio answers", async () => {
    const { offlineReply } = await import("../src/lib/persona");
    expect(offlineReply("What is Java programming? Short answer.")).toMatch(/general questions/);
    expect(offlineReply("java kya hai")).toMatch(/general questions/);
    expect(offlineReply("what are his skills?")).toMatch(/Core stack/);
    expect(offlineReply("show me your reels")).toMatch(/edits video/);
  });
});
