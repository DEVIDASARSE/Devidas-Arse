"use client";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReduced } from "@/lib/loaded";

/** Running SMPTE-style timecode (24 fps). Written straight to the DOM so it never triggers React re-renders. */
export function Timecode() {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (prefersReduced() || !el.current) return;
    const node = el.current, start = performance.now(), pad = (n: number) => String(Math.floor(n)).padStart(2, "0");
    const id = setInterval(() => {
      const t = (performance.now() - start) / 1000;
      node.textContent = `${pad(t / 3600)}:${pad((t / 60) % 60)}:${pad(t % 60)}:${pad((t % 1) * 24)}`;
    }, 42);
    return () => clearInterval(id);
  }, []);
  return <span ref={el} className="mono">00:00:00:00</span>;
}

const TRACKS = [
  { name: "V2", clips: [[4, 22], [28, 18], [50, 30], [84, 12]] },
  { name: "V1", clips: [[0, 30], [32, 26], [60, 22], [84, 16]] },
  { name: "A1", clips: [[0, 48], [50, 50]], wave: true },
];

/** Decorative editing timeline with a moving playhead. */
export function TimelineViz() {
  return (
    <div className="tl-viz" aria-hidden="true">
      <div className="tl-ruler">{Array.from({ length: 21 }, (_, i) => <i key={i} className={i % 5 === 0 ? "maj" : ""} />)}</div>
      {TRACKS.map((t, r) => (
        <div key={t.name} className="tl-track"><span className="mono">{t.name}</span>
          {t.clips.map(([l, w], i) => <b key={i} className={`clip c${(r + i) % 4} ${t.wave ? "wave" : ""}`} style={{ left: `${l}%`, width: `${w}%`, animationDelay: `${(r * 4 + i) * 0.12}s` }} />)}
        </div>
      ))}
      <div className="playhead"><i /></div>
    </div>
  );
}

/** Steps whose connecting line draws as you scroll. */
export function Flow({ steps }: { steps: [string, string][] }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.fromTo("[data-line]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom 60%", scrub: true } });
    gsap.from("[data-step]", { y: 40, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 80%", once: true } });
  }, { scope: root });
  return (
    <div ref={root} className="flow-wrap">
      <span className="flow-line" aria-hidden="true"><i data-line /></span>
      <ol className="flow">
        {steps.map(([t, d], i) => (
          <li key={t} data-step><span className="flow-n mono">0{i + 1}</span><h3 className="serif">{t}</h3><p className="muted">{d}</p></li>
        ))}
      </ol>
    </div>
  );
}
