"use client";
import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReduced, whenLoaded } from "@/lib/loaded";

export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP((_, contextSafe) => {
    if (prefersReduced() || !contextSafe) return;
    const run = contextSafe(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]", root.current).forEach((el) => {
        gsap.from(el, { y: 40, opacity: 0, filter: "blur(8px)", duration: 1, ease: "power3.out", clearProps: "filter", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
    });
    const off = whenLoaded(run);
    // Images and fonts shift layout after first paint; recompute trigger positions.
    const refresh = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") refresh(); else window.addEventListener("load", refresh, { once: true });
    return () => { off(); window.removeEventListener("load", refresh); };
  }, { scope: root });
  return <div ref={root} className={className}>{children}</div>;
}
