"use client";
import { useRef } from "react";

/** Footer wordmark: outlined letters that lift on hover, with a gold spotlight that follows the cursor. */
export default function BigName({ text }: { text: string }) {
  const root = useRef<HTMLDivElement>(null);
  const set = (x: number, y: number) => { root.current?.style.setProperty("--x", `${x}px`); root.current?.style.setProperty("--y", `${y}px`); };
  const letters = (cls: string) => <p className={cls} aria-hidden="true">{[...text].map((c, i) => <span key={i} className="l">{c === " " ? "\u00A0" : c}</span>)}</p>;
  return (
    <div ref={root} className="bn" role="img" aria-label={text}
      onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); set(e.clientX - b.left, e.clientY - b.top); }}
      onPointerLeave={() => set(-999, -999)}>
      {letters("bn-base")}{letters("bn-lit")}
    </div>
  );
}
