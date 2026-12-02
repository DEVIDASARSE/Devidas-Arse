"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { finePointer, prefersReduced } from "@/lib/loaded";

const HOT = "a,button,[data-cursor],input,textarea,select,summary";

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!finePointer() || prefersReduced() || !dot.current || !ring.current) return;
    const d = dot.current, r = ring.current;
    document.documentElement.classList.add("has-cursor");
    const dx = gsap.quickTo(d, "x", { duration: 0.1, ease: "power3.out" }), dy = gsap.quickTo(d, "y", { duration: 0.1, ease: "power3.out" });
    const rx = gsap.quickTo(r, "x", { duration: 0.55, ease: "power3.out" }), ry = gsap.quickTo(r, "y", { duration: 0.55, ease: "power3.out" });
    const move = (e: PointerEvent) => { gsap.set([d, r], { opacity: 1 }); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); };
    const over = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest<HTMLElement>(HOT);
      r.classList.toggle("big", !!t);
      r.textContent = t?.dataset.cursor ?? "";
    };
    const leave = () => gsap.set([d, r], { opacity: 0 });
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (<><div ref={dot} className="cur-dot" aria-hidden="true" /><div ref={ring} className="cur-ring mono" aria-hidden="true" /></>);
}
