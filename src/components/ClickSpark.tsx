"use client";
import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReduced } from "@/lib/loaded";

/** Tiny gold sparks on every click/tap. Purely decorative. */
export default function ClickSpark() {
  useEffect(() => {
    const down = (e: PointerEvent) => {
      if (prefersReduced()) return;
      for (let i = 0; i < 8; i++) {
        const s = document.createElement("i"); s.className = "spark"; s.setAttribute("aria-hidden", "true");
        s.style.left = `${e.clientX}px`; s.style.top = `${e.clientY}px`; document.body.appendChild(s);
        const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4, d = 22 + Math.random() * 22;
        gsap.fromTo(s, { x: 0, y: 0, opacity: 1, scaleY: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, rotate: (a * 180) / Math.PI, opacity: 0, scaleY: 0.3, duration: 0.65, ease: "power3.out", onComplete: () => s.remove() });
      }
    };
    window.addEventListener("pointerdown", down);
    return () => window.removeEventListener("pointerdown", down);
  }, []);
  return null;
}
