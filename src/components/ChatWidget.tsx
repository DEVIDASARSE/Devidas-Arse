"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { prefersReduced } from "@/lib/loaded";

type Msg = { role: "user" | "assistant"; content: string; id: number };
const KEY = "da-chat";
const HINTS = ["Show his best projects", "What’s his tech stack?", "Does he edit videos?", "How can I hire him?"];
const GREETING = "Hi! I’m Devidas’s assistant ✦ Ask me about his projects, skills, video editing or how to work with him. Hindi/Hinglish bhi chalega.";

/** Turns URLs and emails into safe links (no HTML injection). */
function linkify(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g).map((p, i) =>
    /^https?:\/\//.test(p) ? <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>
    : /^[\w.+-]+@[\w-]+\.[\w.]+$/.test(p) ? <a key={i} href={`mailto:${p}`}>{p}</a> : p);
}

function Typewriter({ text, onTick }: { text: string; onTick: () => void }) {
  const [n, setN] = useState(prefersReduced() ? text.length : 0);
  useEffect(() => {
    if (n >= text.length) return;
    const id = setTimeout(() => { setN((v) => Math.min(text.length, v + 3)); onTick(); }, 16);
    return () => clearTimeout(id);
  }, [n, text, onTick]);
  return <>{linkify(text.slice(0, n))}</>;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [teaser, setTeaser] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: GREETING, id: 0 }]);
  const [fresh, setFresh] = useState<number | null>(null);
  const nid = useRef(1);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const scroll = useCallback(() => list.current?.scrollTo({ top: list.current.scrollHeight }), []);

  useEffect(() => {
    // Restoring from sessionStorage must happen after hydration, hence setState in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { const s = sessionStorage.getItem(KEY); if (s) { const m: Msg[] = JSON.parse(s); setMsgs(m); nid.current = m.length + 100; } } catch { /* ignore */ }
    const t = setTimeout(() => { try { if (!sessionStorage.getItem("da-teased")) { setTeaser(true); sessionStorage.setItem("da-teased", "1"); setTimeout(() => setTeaser(false), 9000); } } catch { /* ignore */ } }, 6000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-20))); } catch { /* ignore */ } scroll(); }, [msgs, busy, scroll]);
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTeaser(false); field.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q, id: nid.current++ }];
    setMsgs(next); setInput(""); setBusy(true);
    let reply = "I’m offline right now — please use the contact form below.";
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next.slice(1).map(({ role, content }) => ({ role, content })) }) });
      const j = await r.json(); reply = j.reply || j.error || reply;
    } catch { /* keep fallback */ }
    const id = nid.current++; setFresh(id);
    setMsgs([...next, { role: "assistant", content: reply, id }]); setBusy(false);
  }
  const reset = () => { setMsgs([{ role: "assistant", content: GREETING, id: 0 }]); setFresh(null); };
  const submit = (e: FormEvent) => { e.preventDefault(); send(input); };

  return (
    <>
      {teaser && !open && <button type="button" className="chat-teaser" onClick={() => setOpen(true)}>Ask me about Devidas ✦</button>}
      <button type="button" className="chat-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="chat-panel" data-cursor={open ? "Close" : "Ask AI"}>
        <span className="pulse" aria-hidden="true" /><span aria-hidden="true">{open ? "✕" : "✦"}</span><span className="mono">{open ? "Close" : "Ask AI"}</span>
      </button>
      <section id="chat-panel" className={`chat ${open ? "open" : ""}`} aria-label="AI assistant" aria-hidden={!open} inert={!open}>
        <header className="chat-h">
          <span className="avatar" aria-hidden="true">DA</span>
          <div><p className="chat-t">Devidas’s assistant</p><p className="mono chat-s"><i className="status" />Online</p></div>
          <button type="button" onClick={reset} className="chat-x mono" aria-label="Clear conversation">Clear</button>
        </header>
        <div ref={list} className="chat-list" role="log" aria-live="polite" data-lenis-prevent>
          {msgs.map((m) => <p key={m.id} className={`bub ${m.role}`}>{m.role === "assistant" && m.id === fresh ? <Typewriter text={m.content} onTick={scroll} /> : linkify(m.content)}</p>)}
          {busy && <p className="bub assistant typing" aria-label="Typing"><i /><i /><i /></p>}
        </div>
        <div className="hints" data-lenis-prevent>{HINTS.map((h) => <button key={h} type="button" className="chip" onClick={() => send(h)} disabled={busy}>{h}</button>)}</div>
        <form onSubmit={submit} className="chat-f">
          <input ref={field} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Type your question…" aria-label="Your question" />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send">↑</button>
        </form>
      </section>
    </>
  );
}
