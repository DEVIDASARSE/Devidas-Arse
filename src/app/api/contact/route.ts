import { NextResponse } from "next/server";
import { site } from "@/data/site";
import { validateContact } from "@/lib/validate";
import { rateLimit } from "@/lib/rate";

export const runtime = "nodejs";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000)) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true }); // honeypot: pretend success
  const v = validateContact(body);
  if (!v.ok) return NextResponse.json({ error: "Please check the form.", errors: v.errors }, { status: 400 });
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "not-configured" }, { status: 503 });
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
    if (!r.ok) throw new Error(String(r.status));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "send-failed" }, { status: 502 });
  }
}
