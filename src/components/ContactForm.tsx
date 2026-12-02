"use client";
import { useState, type FormEvent } from "react";
import { BUDGETS, validateContact, type ContactErrors } from "@/lib/validate";

type State = "idle" | "sending" | "ok" | "error";

function Err({ id, errors }: { id: keyof ContactErrors; errors: ContactErrors }) {
  return errors[id] ? <p id={`${id}-err`} className="err" role="alert">{errors[id]}</p> : null;
}

export default function ContactForm({ topic, email }: { topic: "dev" | "video"; email: string }) {
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [msg, setMsg] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = { name: fd.get("name"), email: fd.get("email"), budget: fd.get("budget"), message: fd.get("message"), website: fd.get("website"), topic };
    const v = validateContact(payload);
    if (!v.ok) { setErrors(v.errors); setState("idle"); return; }
    setErrors({}); setState("sending"); setMsg("");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setState("ok"); return; }
      if (j.errors) { setErrors(j.errors); setState("idle"); return; }
      setMsg(j.error === "not-configured" || j.error === "send-failed" ? "The form can’t send right now." : j.error || "Something went wrong.");
      setState("error");
    } catch { setMsg("Network error."); setState("error"); }
  }

  if (state === "ok") return (
    <div className="form-ok" role="status">
      <p className="h2 gold">Message sent.</p>
      <p className="muted mt-4">Thank you — I’ll reply personally within a day or two.</p>
    </div>
  );

  const f = (id: keyof ContactErrors) => ({ "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? `${id}-err` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="form" aria-label="Contact form">
      <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-x-8 md:grid-cols-2">
        <div className="field"><input id="name" name="name" placeholder=" " autoComplete="name" required {...f("name")} /><label htmlFor="name">Your name</label><Err id="name" errors={errors} /></div>
        <div className="field"><input id="email" name="email" type="email" placeholder=" " autoComplete="email" required {...f("email")} /><label htmlFor="email">Email address</label><Err id="email" errors={errors} /></div>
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
        <button type="submit" className="btn btn-main" disabled={state === "sending"} data-cursor="Send">{state === "sending" ? "Sending…" : "Send message"}</button>
        {state === "error" && <p className="err" role="alert">{msg} <a className="u-link" href={`mailto:${email}`}>Email me directly</a>.</p>}
      </div>
    </form>
  );
}
