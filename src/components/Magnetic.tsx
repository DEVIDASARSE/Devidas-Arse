"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { finePointer, prefersReduced } from "@/lib/loaded";

export default function Magnetic({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const n = el.current;
    if (!n || !finePointer() || prefersReduced()) return;
    const x = gsap.quickTo(n, "x", { duration: 0.8, ease: "elastic.out(1,0.5)" }), y = gsap.quickTo(n, "y", { duration: 0.8, ease: "elastic.out(1,0.5)" });
    const move = (e: PointerEvent) => { const b = n.getBoundingClientRect(); x((e.clientX - (b.left + b.width / 2)) * strength); y((e.clientY - (b.top + b.height / 2)) * strength); };
    const leave = () => { x(0); y(0); };
    n.addEventListener("pointermove", move); n.addEventListener("pointerleave", leave);
    return () => { n.removeEventListener("pointermove", move); n.removeEventListener("pointerleave", leave); };
  }, [strength]);
  return <span ref={el} className="inline-block">{children}</span>;
}
