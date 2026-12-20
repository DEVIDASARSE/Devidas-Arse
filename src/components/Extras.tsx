"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Non-critical widgets load after the page is interactive, keeping the initial bundle small.
const ChatWidget = dynamic(() => import("./ChatWidget"), { ssr: false });
const Cursor = dynamic(() => import("./Cursor"), { ssr: false });
const ClickSpark = dynamic(() => import("./ClickSpark"), { ssr: false });

export default function Extras() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) { const id = w.requestIdleCallback(go, { timeout: 2500 }); return () => w.cancelIdleCallback?.(id); }
    const t = window.setTimeout(go, 1500); return () => window.clearTimeout(t);
  }, []);
  return ready ? <><Cursor /><ClickSpark /><ChatWidget /></> : null;
}
