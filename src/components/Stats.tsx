"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReduced } from "@/lib/loaded";

type Item = { label: string; value: number; decimals?: number; suffix?: string };

export default function Stats({ items, className = "" }: { items: Item[]; className?: string }) {
  const root = useRef<HTMLDListElement>(null);
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-count]", root.current).forEach((n, i) => {
      const { value, decimals = 0 } = items[i], o = { v: 0 };
      n.textContent = (0).toFixed(decimals);
      gsap.to(o, { v: value, duration: 1.8, ease: "power3.out", onUpdate: () => { n.textContent = o.v.toFixed(decimals); }, scrollTrigger: { trigger: n, start: "top 92%", once: true } });
    });
  }, { scope: root });
  return (
    <dl ref={root} className={`stats ${className}`}>
      {items.map((s) => (
        <div key={s.label}>
          <dt className="mono muted">{s.label}</dt>
          <dd className="stat-n"><span data-count>{s.value.toFixed(s.decimals ?? 0)}</span>{s.suffix && <i className="dot">{s.suffix}</i>}</dd>
        </div>
      ))}
    </dl>
  );
}
