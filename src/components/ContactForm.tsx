"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BUDGETS, validateContact, type ContactErrors, type ContactInput } from "@/lib/validate";

type State = "idle" | "sending" | "ok" | "error";
const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "";

function Err({ id, errors }: { id: keyof ContactErrors; errors: ContactErrors }) {
  return errors[id] ? <p id={`${id}-err`} className="err" role="alert">{errors[id]}</p> : null;
}

/** Browser-side delivery through Web3Forms (free; its free plan only accepts submissions from the browser). */
async function sendViaWeb3Forms(d: ContactInput) {
  if (!WEB3FORMS_KEY) return false;
  try {
    const r = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY, subject: `Portfolio enquiry (${d.topic}) from ${d.name}`, from_name: "Portfolio contact form",
        name: d.name, email: d.email, replyto: d.email, budget: d.budget, message: d.message,
      }),
    });
    const j = await r.json().catch(() => ({}));
    return r.ok && j.success !== false;
  } catch { return false; }
}

/**
 * Keyless delivery through FormSubmit (formsubmit.co). The very first message sends the site owner a one-time
 * "Activate form" email; after clicking it, every enquiry arrives in the inbox. Nothing to configure.
 */
async function sendViaFormSubmit(to: string, d: ContactInput) {
  try {
    const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ _subject: `Portfolio enquiry (${d.topic}) from ${d.name}`, _template: "table", _captcha: "false", _replyto: d.email, name: d.name, email: d.email, budget: d.budget, message: d.message }),
    });
    const j = await r.json().catch(() => ({}));
    return r.ok && String(j.success) === "true";
  } catch { return false; }
}

const mailto = (to: string, d: ContactInput) =>
  `mailto:${to}?subject=${encodeURIComponent(`Portfolio enquiry (${d.topic}) from ${d.name}`)}&body=${encodeURIComponent(`${d.message}\n\nBudget: ${d.budget}\nFrom: ${d.name} <${d.email}>`)}`;

export default function ContactForm({ topic, email }: { topic: "dev" | "video"; email: string }) {
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [msg, setMsg] = useState("");
  const [fallback, setFallback] = useState<string | null>(null);
  const openedAt = useRef(0);
  useEffect(() => { openedAt.current = Date.now(); }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = { name: fd.get("name"), email: fd.get("email"), budget: fd.get("budget"), message: fd.get("message"), website: fd.get("fax_hp"), topic, elapsed: Date.now() - openedAt.current };
    const v = validateContact(payload);
    if (!v.ok) { setErrors(v.errors); setState("idle"); return; }
    setErrors({}); setState("sending"); setMsg(""); setFallback(null);
    let status = 0, j: { error?: string; errors?: ContactErrors } = {};
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      status = r.status; j = await r.json().catch(() => ({}));
      if (r.ok) { setState("ok"); return; }
      if (j.errors) { setErrors(j.errors); setState("idle"); return; }
    } catch { /* network: try the browser-side route below */ }
    if (status !== 429 && ((await sendViaWeb3Forms(v.data)) || (await sendViaFormSubmit(email, v.data)))) { setState("ok"); return; }
    // Last resort that always works: open the visitor's mail app with everything pre-filled.
    setFallback(mailto(email, v.data));
    setMsg(status === 429 ? "Too many attempts, please try again in a few minutes." : "The form couldn’t deliver your message automatically.");
    setState("error");
  }

  if (state === "ok") return (
    <div className="form-ok glass-panel" role="status">
      <p className="h2 gold">Message sent.</p>
      <p className="muted mt-4">Thank you — I’ll reply personally within a day or two.</p>
    </div>
  );

  const f = (id: keyof ContactErrors) => ({ "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? `${id}-err` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="form glass-panel" aria-label="Contact form">
      <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true"><label>Leave empty<input name="fax_hp" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-x-8 md:grid-cols-2">
        <div className="field"><input id="name" name="name" placeholder=" " autoComplete="name" required {...f("name")} /><label htmlFor="name">Your name</label><Err id="name" errors={errors} /></div>
        <div className="field"><input id="email" name="email" type="email" inputMode="email" placeholder=" " autoComplete="email" required {...f("email")} /><label htmlFor="email">Email address</label><Err id="email" errors={errors} /></div>
      </div>
      <div className="field">
        <select id="budget" name="budget" defaultValue="" required {...f("budget")}>
          <option value="" disabled>Select…</option>
          {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <label htmlFor="budget">Budget</label><Err id="budget" errors={errors} />
      </div>
      <div className="field"><textarea id="message" name="message" rows={4} placeholder=" " required {...f("message")} /><label htmlFor="message">Tell me about your project</label><Err id="message" errors={errors} /></div>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-main" disabled={state === "sending"} data-cursor="Send">{state === "sending" ? <><span className="btn-spin" aria-hidden="true" />Sending…</> : "Send message"}</button>
        {state === "error" && (
          <div className="form-fallback" role="alert">
            <p className="err">{msg}</p>
            {fallback && <a className="btn btn-ghost btn-sm" href={fallback}>Send it from your email app ↗</a>}
          </div>
        )}
      </div>
    </form>
  );
}
