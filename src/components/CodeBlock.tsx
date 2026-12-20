"use client";
import { useState } from "react";

export default function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ }
  };
  return (
    <div className="code">
      <div className="code-h mono"><span>{lang || "code"}</span><button type="button" onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button></div>
      <pre tabIndex={0}><code>{code}</code></pre>
    </div>
  );
}
