"use client";
import { Fragment, useRef, type ElementType } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReduced, whenLoaded } from "@/lib/loaded";

/** Word-by-word masked reveal. Screen readers get the full text via aria-label. */
export default function SplitText({ children, as: Tag = "h2", className = "", italic = [] }: { children: string; as?: ElementType; className?: string; italic?: number[] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP((_, contextSafe) => {
    if (prefersReduced() || !contextSafe || !root.current) return;
    const words = root.current.querySelectorAll(".wi");
    gsap.set(words, { yPercent: 115 });
    const run = contextSafe(() => {
      gsap.to(words, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: root.current, start: "top 92%", once: true } });
    });
    return whenLoaded(run);
  }, { scope: root });
  return (
    <Tag ref={root} className={className} aria-label={children}>
      {children.split(" ").map((w, i) => <Fragment key={i}><span className="w" aria-hidden="true"><span className={`wi${italic.includes(i) ? " it" : ""}`}>{w}</span></span>{" "}</Fragment>)}
    </Tag>
  );
}
