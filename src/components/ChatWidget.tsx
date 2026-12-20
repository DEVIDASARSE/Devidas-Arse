"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent as RKeyboardEvent } from "react";
import { renderMarkdown } from "@/lib/markdown";

type Msg = { role: "user" | "assistant"; content: string; id: number; error?: boolean };
const KEY = "da-chat-v2";
const HINTS = ["What is Java programming?", "Show Devidas’s best projects", "Explain REST vs GraphQL", "Does he edit videos?", "How can I hire him?"];

const Icon = {
  copy: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></svg>,
  check: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>,
  redo: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>,
  speak: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>,
  up: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>,
  stop: <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>,
  expand: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>,
  shrink: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" /></svg>,
  close: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>,
  plus: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z" /></svg>,
  spark: <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2.5c.4 3.9 1.6 6.3 3.3 7.9 1.7 1.6 4.1 2.4 6.2 2.6-2.1.2-4.5 1-6.2 2.6-1.7 1.6-2.9 4-3.3 7.9-.4-3.9-1.6-6.3-3.3-7.9C7 14 4.6 13.2 2.5 13c2.1-.2 4.5-1 6.2-2.6C10.4 8.8 11.6 6.4 12 2.5z" /></svg>,
};

/** Last-resort AI: Pollinations' public OpenAI-compatible endpoint, called from the visitor's browser (no key, small per-visitor quota). */
async function keyless(system: string, messages: { role: string; content: string }[], signal: AbortSignal, onText: (t: string) => void) {
  const ctl = new AbortController();
  const stop = () => ctl.abort(); signal.addEventListener("abort", stop);
  const t = setTimeout(stop, 25000);
  try {
    const r = await fetch("https://text.pollinations.ai/openai", {
      method: "POST", signal: ctl.signal, headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: "openai", stream: true, private: true, messages: [{ role: "system", content: system }, ...messages] }),
    });
    if (!r.ok || !r.body) return;
    const reader = r.body.getReader(), dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith("data:") || line.includes("[DONE]")) continue;
        try { const d = JSON.parse(line.slice(5)).choices?.[0]?.delta?.content; if (d) onText(d); } catch { /* partial line */ }
      }
    }
  } finally { clearTimeout(t); signal.removeEventListener("abort", stop); }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [big, setBig] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [input, setInput] = useState("");
  const [teaser, setTeaser] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const nid = useRef(1), pinned = useRef(true), abort = useRef<AbortController | null>(null);
  const list = useRef<HTMLDivElement>(null), field = useRef<HTMLTextAreaElement>(null), fab = useRef<HTMLButtonElement>(null), panel = useRef<HTMLElement>(null);

  const scrollDown = useCallback((force = false) => { const el = list.current; if (el && (force || pinned.current)) el.scrollTop = el.scrollHeight; }, []);
  const onScroll = () => { const el = list.current; if (el) pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; };

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) { const m: Msg[] = JSON.parse(s);
      setMsgs(m.filter((x) => !x.error && x.content)); nid.current = m.length + 100; } } catch { /* ignore */ }
    const t = setTimeout(() => { try { if (!sessionStorage.getItem("da-teased")) { setTeaser(true); sessionStorage.setItem("da-teased", "1"); setTimeout(() => setTeaser(false), 9000); } } catch { /* ignore */ } }, 6000);
    const openEv = () => setOpen(true);
    window.addEventListener("chat:open", openEv);
    return () => { clearTimeout(t); window.removeEventListener("chat:open", openEv); };
  }, []);
  useEffect(() => { if (!streaming) try { localStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ } scrollDown(); }, [msgs, streaming, scrollDown]);

  // Open/close: focus, Escape, lock page scroll on phones, follow the on-screen keyboard (iOS visualViewport).
  useEffect(() => {
    const root = document.documentElement;
    if (!open) { root.classList.remove("chat-lock"); return; }
    setTeaser(false);
    const phone = window.matchMedia("(max-width: 640px)").matches;
    if (phone) root.classList.add("chat-lock"); else field.current?.focus();
    requestAnimationFrame(() => scrollDown(true));
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); fab.current?.focus(); } };
    const vv = window.visualViewport;
    const fit = () => { if (panel.current && vv && phone) { panel.current.style.setProperty("--vvh", `${vv.height}px`); panel.current.style.setProperty("--vvt", `${vv.offsetTop}px`); scrollDown(); } };
    fit(); vv?.addEventListener("resize", fit); vv?.addEventListener("scroll", fit);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); vv?.removeEventListener("resize", fit); vv?.removeEventListener("scroll", fit); root.classList.remove("chat-lock"); };
  }, [open, scrollDown]);

  // Auto-grow the textarea like ChatGPT's composer.
  useEffect(() => { const t = field.current; if (!t) return; t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight, 160)}px`; }, [input]);

  const patchLast = (fn: (m: Msg) => Msg) => setMsgs((all) => all.map((m, i) => (i === all.length - 1 ? fn(m) : m)));

  async function ask(history: Msg[], text: string) {
    const q = text.trim();
    if (!q || streaming) return;
    const userMsg: Msg = { role: "user", content: q, id: nid.current++ };
    setMsgs([...history, userMsg, { role: "assistant", content: "", id: nid.current++ }]);
    setInput(""); setStreaming(true); pinned.current = true;
    const ctl = (abort.current = new AbortController());
    // Smooth "typing": network chunks go into a buffer that is revealed a few characters per frame.
    let shown = "", target = "", finished = false, raf = 0;
    const pump = () => {
      if (shown.length < target.length) {
        const step = Math.max(2, Math.ceil((target.length - shown.length) / 12));
        shown = target.slice(0, shown.length + step);
        const s = shown; patchLast((m) => ({ ...m, content: s }));
      }
      if (!finished || shown.length < target.length) raf = requestAnimationFrame(pump);
    };
    raf = requestAnimationFrame(pump);
    const done = () => new Promise<void>((res) => { finished = true; const wait = () => (shown.length >= target.length ? res() : setTimeout(wait, 30)); wait(); });
    try {
      const payload = [...history, userMsg].filter((m) => !m.error && m.content).slice(-16).map(({ role, content }) => ({ role, content }));
      const r = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: payload }), signal: ctl.signal });
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || "Something went wrong. Please try again."); }
      if (r.headers.get("content-type")?.includes("application/json")) {
        const j = await r.json();
        // Server has no working AI key: try a keyless public model from the browser (visitor's own quota), else use the offline answer.
        if (j.offline && j.system) { await keyless(j.system, payload, ctl.signal, (t) => { target += t; }).catch(() => {}); }
        if (!target) target = j.reply || "";
      }
      else {
        const reader = r.body!.getReader(), dec = new TextDecoder();
        for (;;) { const { done: end, value } = await reader.read(); if (end) break; target += dec.decode(value, { stream: true }); }
      }
      await done();
    } catch (e) {
      finished = true; cancelAnimationFrame(raf);
      if (e instanceof DOMException && e.name === "AbortError") { const s = target; patchLast((m) => ({ ...m, content: s || "_Stopped._" })); }
      else patchLast((m) => ({ ...m, content: m.content || (e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Network error — check your connection and try again."), error: !m.content }));
    } finally { cancelAnimationFrame(raf); setStreaming(false); abort.current = null; }
  }
  const stop = () => abort.current?.abort();
  const regenerate = () => { const i = msgs.length - 2; if (i >= 0 && msgs[i].role === "user") ask(msgs.slice(0, i), msgs[i].content); };
  const reset = () => { stop(); window.speechSynthesis?.cancel(); setSpeaking(null); setMsgs([]); field.current?.focus(); };
  const copy = async (m: Msg) => { try { await navigator.clipboard.writeText(m.content); setCopied(m.id); setTimeout(() => setCopied(null), 1600); } catch { /* blocked */ } };
  const speak = (m: Msg) => {
    const s = window.speechSynthesis; if (!s) return;
    if (speaking === m.id) { s.cancel(); setSpeaking(null); return; }
    s.cancel();
    const u = new SpeechSynthesisUtterance(m.content.replace(/```[\s\S]*?```/g, " code example. ").replace(/[#*_`>|-]/g, " "));
    u.lang = /[ऀ-ॿ]/.test(m.content) ? "hi-IN" : "en-IN"; u.onend = u.onerror = () => setSpeaking(null);
    setSpeaking(m.id); s.speak(u);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); ask(msgs, input); };
  const onKey = (e: RKeyboardEvent<HTMLTextAreaElement>) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(msgs, input); } };

  const empty = msgs.length === 0;
  return (
    <>
      {teaser && !open && <button type="button" className="chat-teaser lg" onClick={() => setOpen(true)}>Ask me anything ✦</button>}
      <button ref={fab} type="button" className={`chat-fab ${open ? "is-open" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="chat-panel" aria-label={open ? "Close chat assistant" : "Open chat assistant"} data-cursor={open ? "Close" : "Ask AI"}>
        <span className="pulse" aria-hidden="true" /><span className="fab-ic" aria-hidden="true">{open ? Icon.close : Icon.spark}</span><span className="mono fab-t" aria-hidden="true">{open ? "Close" : "Ask AI"}</span>
      </button>
      <section ref={panel} id="chat-panel" className={`chat lg ${open ? "open" : ""} ${big ? "big" : ""}`} role="dialog" aria-label="AI assistant" aria-hidden={!open} inert={!open}>
        <header className="chat-h">
          <span className="avatar" aria-hidden="true">{Icon.spark}</span>
          <div className="min-w-0"><p className="chat-t">Devidas AI</p><p className="mono chat-s"><i className="status" />{streaming ? "Typing…" : "Online · Ask anything"}</p></div>
          <div className="chat-tools">
            <button type="button" onClick={reset} aria-label="New chat" title="New chat">{Icon.plus}</button>
            <button type="button" className="hide-phone" onClick={() => setBig((b) => !b)} aria-label={big ? "Smaller window" : "Bigger window"} title={big ? "Smaller" : "Expand"}>{big ? Icon.shrink : Icon.expand}</button>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" title="Close">{Icon.close}</button>
          </div>
        </header>
        <div ref={list} onScroll={onScroll} className="chat-list" role="log" aria-live="polite" data-lenis-prevent>
          {empty && (
            <div className="chat-empty">
              <span className="orb" aria-hidden="true" />
              <p className="serif">How can I help you today?</p>
              <p className="muted">Ask about Devidas, his projects and video work — or anything else: coding, tech, studies. Hindi / Hinglish bhi chalega.</p>
              <div className="hints">{HINTS.map((h) => <button key={h} type="button" className="chip" onClick={() => ask(msgs, h)}>{h}</button>)}</div>
            </div>
          )}
          {msgs.map((m, i) => {
            const live = streaming && i === msgs.length - 1;
            return (
              <div key={m.id} className={`msg ${m.role}`}>
                {m.role === "assistant" && <span className="m-av" aria-hidden="true">{Icon.spark}</span>}
                <div className="m-body">
                  <div className={`bub ${m.role}${m.error ? " err" : ""}${live ? " live" : ""}`}>
                    {m.role === "assistant" && !m.content && live
                      ? <span className="typing" aria-label="Thinking"><i /><i /><i /></span>
                      : m.role === "assistant" && !m.error ? renderMarkdown(m.content) : m.content}
                  </div>
                  {m.role === "assistant" && m.content && !live && (
                    <div className="msg-a">
                      {m.error
                        ? <button type="button" onClick={regenerate} className="mono">Retry</button>
                        : <>
                            <button type="button" onClick={() => copy(m)} aria-label="Copy reply" title="Copy">{copied === m.id ? Icon.check : Icon.copy}</button>
                            <button type="button" onClick={() => speak(m)} aria-label={speaking === m.id ? "Stop reading" : "Read aloud"} title="Read aloud" className={speaking === m.id ? "on" : ""}>{Icon.speak}</button>
                            {i === msgs.length - 1 && <button type="button" onClick={regenerate} aria-label="Regenerate reply" title="Regenerate">{Icon.redo}</button>}
                          </>}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <form onSubmit={submit} className="chat-f">
          <label htmlFor="chat-input" className="sr-only">Your message</label>
          <div className="composer">
            <textarea id="chat-input" ref={field} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} maxLength={4000} placeholder="Ask anything…" autoComplete="off" enterKeyHint="send" />
            {streaming
              ? <button type="button" onClick={stop} aria-label="Stop generating" className="send stop">{Icon.stop}</button>
              : <button type="submit" disabled={!input.trim()} aria-label="Send message" className="send">{Icon.up}</button>}
          </div>
        </form>
        <p className="chat-note mono">AI can make mistakes. Facts about Devidas come from this portfolio.</p>
      </section>
    </>
  );
}
