"use client";
import { useEffect, useRef, type HTMLAttributes } from "react";
import { gsap } from "@/lib/gsap";
import { finePointer, prefersReduced } from "@/lib/loaded";

/** 3D tilt + cursor spotlight. Outer element keeps layout/reveal; inner element tilts. */
export default function Tilt({ children, className = "", max = 6, ...rest }: HTMLAttributes<HTMLDivElement> & { max?: number }) {
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const n = inner.current;
    if (!n || !finePointer() || prefersReduced()) return;
    const move = (e: PointerEvent) => {
      const b = n.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      gsap.to(n, { rotateY: (px - 0.5) * max * 2, rotateX: (0.5 - py) * max * 2, duration: 0.6, ease: "power3.out" });
      n.style.setProperty("--mx", `${px * 100}%`); n.style.setProperty("--my", `${py * 100}%`);
    };
    const leave = () => gsap.to(n, { rotateX: 0, rotateY: 0, duration: 0.9, ease: "expo.out" });
    n.addEventListener("pointermove", move); n.addEventListener("pointerleave", leave);
    return () => { n.removeEventListener("pointermove", move); n.removeEventListener("pointerleave", leave); gsap.killTweensOf(n); };
  }, [max]);
  return <div className={`tilt ${className}`} {...rest}><div ref={inner} className="tilt-in">{children}</div></div>;
}
