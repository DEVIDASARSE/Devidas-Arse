"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

const KEY = "da-loaded";

export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = document.documentElement.dataset.motion === "off";
    let seen = false;
    try { seen = sessionStorage.getItem(KEY) === "1"; } catch { /* storage unavailable */ }
    const min = reduce ? 0.2 : seen ? 0.4 : 0.9;
    const count = el.querySelector<HTMLElement>("[data-count]");
    const n = { v: 0 };
    const paint = () => {
      if (count) count.textContent = String(Math.round(n.v)).padStart(3, "0");
      el.style.setProperty("--p", String(n.v / 100));
    };
    const assets = Promise.all([
      document.fonts.ready,
      document.readyState === "complete" ? null : new Promise((r) => window.addEventListener("load", r, { once: true })),
    ]);
    let alive = true, finished = false;
    const finish = () => {
      if (!alive || finished) return;
      finished = true;
      ctx.add(() => {
        gsap.to(n, { v: 100, duration: 0.2, onUpdate: paint });
        gsap.timeline({
          delay: 0.2,
          onComplete: () => {
            try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
            document.documentElement.dataset.loaded = "1";
            window.dispatchEvent(new Event("loader:done"));
            setDone(true);
          },
        })
          .to("[data-in]", { opacity: 0, duration: 0.25 })
          .to("[data-top]", { yPercent: -100, duration: 0.7, ease: "expo.inOut" }, 0)
          .to("[data-bot]", { yPercent: 100, duration: 0.7, ease: "expo.inOut" }, 0);
      });
    };
    const failsafe = window.setTimeout(finish, 5000); // never trap the visitor behind the loader
    const ctx = gsap.context(() => {
      gsap.to(n, {
        v: 90, duration: min, ease: "power2.out", onUpdate: paint,
        onComplete: () => assets.then(finish),
      });
    }, el);
    return () => { alive = false; window.clearTimeout(failsafe); ctx.revert(); };
  }, []);

  if (done) return null;
  return (
    <div ref={root} className="loader" aria-hidden="true">
      <div data-top /><div data-bot />
      <div data-in className="loader-in">
        <svg className="logo-svg" viewBox="0 0 200 120" fill="none" aria-hidden="true">
          <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C9A96E" /><stop offset="1" stopColor="#E8D5A8" /></linearGradient></defs>
          <circle className="ring" cx="100" cy="60" r="54" pathLength="1" />
          <circle className="ring r2" cx="100" cy="60" r="44" pathLength="1" />
          <path className="ltr" pathLength="1" d="M62 38V82H78C94 82 102 72 102 60C102 48 94 38 78 38Z" />
          <path className="ltr a" pathLength="1" d="M108 82L125 38L142 82M114 68H136" />
          <circle r="2.6" fill="#E8D5A8"><animateMotion dur="2.4s" repeatCount="indefinite" path="M100,6 a54,54 0 1,1 -0.01,0" /></circle>
        </svg>
        <p data-count className="count mono">000</p>
        <div className="bar"><span /></div>
        <p className="mono" style={{ fontSize: ".75rem", color: "#B4B4BC" }}>Portfolio 2026 · Bhopal, India</p>
      </div>
    </div>
  );
}
