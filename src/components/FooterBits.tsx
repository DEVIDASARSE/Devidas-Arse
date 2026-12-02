"use client";
import { useEffect, useState } from "react";

export function LocalTime({ tz = "Asia/Kolkata", city = "Bhopal" }: { tz?: string; city?: string }) {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });
    const tick = () => setT(fmt.format(new Date()));
    tick(); const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [tz]);
  return <span className="mono">{city} · {t || "--:--"} IST</span>;
}

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(email); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { window.location.href = `mailto:${email}`; }
  }
  return (
    <>
      <button type="button" onClick={copy} className="btn btn-main" data-cursor="Copy">{email}</button>
      <span role="status" className={`toast mono ${copied ? "show" : ""}`}>{copied ? "Email copied ✓" : ""}</span>
    </>
  );
}
