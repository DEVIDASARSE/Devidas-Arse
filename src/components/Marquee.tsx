"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReduced } from "@/lib/loaded";

/** Infinite ticker whose speed and direction react to scroll velocity. */
export default function Marquee({ items }: { items: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = track.current;
    if (!t || prefersReduced()) return;
    let x = 0, last = window.scrollY, dir = 1, boost = 0;
    const tick = (_: number, dt: number) => {
      const y = window.scrollY, d = y - last; last = y;
      if (d !== 0) dir = d > 0 ? 1 : -1;
      boost += (Math.min(Math.abs(d), 60) * 0.35 - boost) * 0.1;
      const w = (t.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
      x -= dir * (0.6 + boost) * (dt / 16.7);
      if (x <= -w) x += w; if (x > 0) x -= w;
      t.style.transform = `translate3d(${x}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  return (
    <div className="marquee" aria-hidden="true">
      <div ref={track} className="marquee-track">
        {[0, 1].map((i) => <ul key={i} className="marquee-list">{items.map((s) => <li key={s}>{s}<span className="dot"> ✦</span></li>)}</ul>)}
      </div>
    </div>
  );
}
