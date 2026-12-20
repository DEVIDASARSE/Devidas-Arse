import { NextResponse } from "next/server";
import { site } from "@/data/site";
import { validateContact } from "@/lib/validate";
import { guardRequest } from "@/lib/guard";
import nodemailer from "nodemailer";

const env = (k: string) => (process.env[k] ?? "").trim().replace(/^["']|["']$/g, "");
/** Gmail SMTP: GMAIL_USER = your Gmail address, GMAIL_APP_PASSWORD = a 16-character App Password (Google Account → Security → App passwords). */
async function sendViaGmail(d: { name: string; email: string; budget: string; message: string; topic: string }) {
  const user = env("GMAIL_USER"), pass = env("GMAIL_APP_PASSWORD").replace(/\s+/g, "");
  if (!user || !pass) return false;
  const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 });
  await t.sendMail({
    from: `"Portfolio" <${user}>`, to: env("CONTACT_TO_EMAIL") || user, replyTo: d.email,
    subject: `Portfolio enquiry (${d.topic}) from ${d.name.replace(/[\r\n]/g, " ")}`,
    text: `${d.name} <${d.email}>\nBudget: ${d.budget}\n\n${d.message}`,
    html: `<p><b>${esc(d.name)}</b> &lt;${esc(d.email)}&gt;</p><p>Budget: ${esc(d.budget)}</p><p style="white-space:pre-wrap">${esc(d.message)}</p>`,
  });
  return true;
}

export const runtime = "nodejs";
const MIN_FILL_MS = 1500; // humans take longer than this to fill the form
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Owner check: open /api/contact in a browser to see which delivery routes are configured (no secrets shown). */
export async function GET() {
  return NextResponse.json({
    gmail: !!(env("GMAIL_USER") && env("GMAIL_APP_PASSWORD")), resend: !!process.env.RESEND_API_KEY, web3forms: !!process.env.NEXT_PUBLIC_WEB3FORMS_KEY,
    formsubmit: "always on as a fallback — the first message sends an 'Activate form' email to " + (process.env.CONTACT_TO_EMAIL || site.email) + "; click it once.",
  }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const bad = await guardRequest(req, { name: "contact", max: 5, windowMs: 10 * 60_000, maxBytes: 10_000 });
  if (bad.error) return NextResponse.json({ error: bad.error }, { status: bad.status });
  const body = (bad.body ?? {}) as Record<string, unknown>;
  const looksLikeBot = (typeof body.website === "string" && body.website !== "") || typeof body.elapsed !== "number" || body.elapsed < MIN_FILL_MS;
  if (looksLikeBot) return NextResponse.json({ ok: true }); // silently drop, give bots no signal

  const v = validateContact(body);
  if (!v.ok) return NextResponse.json({ error: "Please check the form.", errors: v.errors }, { status: 400 });
  // 1) Gmail SMTP (most reliable, no domain needed). 2) Resend. 3) The browser then tries Web3Forms, FormSubmit, then the mail app.
  try { if (await sendViaGmail(v.data)) return NextResponse.json({ ok: true }); }
  catch (e) { console.error("[contact] Gmail SMTP failed:", (e as Error).message); }
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.warn("[contact] RESEND_API_KEY is not set; the browser will try Web3Forms or the mail app."); return NextResponse.json({ error: "not-configured" }, { status: 503 }); }

  const { name, email, budget, message, topic } = v.data;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL || site.email],
        reply_to: email,
        subject: `Portfolio enquiry (${topic}) from ${name.replace(/[\r\n]/g, " ")}`,
        html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;</p><p>Budget: ${esc(budget)}</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
      }),
      signal: AbortSignal.timeout(12000),
    });
    const sent = (await r.json().catch(() => null)) as { id?: string; message?: string } | null;
    // Success only when Resend accepted the email. The reason is logged (visible in Vercel → Logs), never sent to the visitor.
    if (!r.ok || !sent?.id) { console.error("[contact] Resend rejected the email:", r.status, sent?.message); throw new Error(String(r.status)); }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "send-failed" }, { status: 502 });
  }
}
