"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { whenLoaded } from "@/lib/loaded";

/**
 * Reveals [data-reveal] blocks and .split headings once they scroll into view.
 * One IntersectionObserver + CSS transitions (no per-element GSAP), and content stays
 * visible if JavaScript or the observer is unavailable: hiding only starts when <html> has the "js" class.
 */
export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    document.documentElement.classList.add("js");
    // Every h1–h5 that isn't already a word-split heading gets the luxury mask reveal (.hx).
    el.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5").forEach((h) => { if (!h.classList.contains("split") && !h.closest(".split, .chat, [data-no-hx]")) h.classList.add("hx"); });
    const targets = [...el.querySelectorAll<HTMLElement>("[data-reveal], .split, .hx")];
    const show = (t: HTMLElement) => { t.classList.add("in"); setTimeout(() => t.classList.add("done"), 1400); };
    let io: IntersectionObserver | undefined;
    const run = () => {
      if (!("IntersectionObserver" in window)) return targets.forEach(show);
      io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { show(e.target as HTMLElement); io?.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
      targets.forEach((t) => io!.observe(t));
    };
    const off = whenLoaded(run);
    const failsafe = setTimeout(() => targets.forEach(show), 9000); // never leave content hidden
    const refresh = () => ScrollTrigger.refresh(); // fonts/images shift layout after first paint
    if (document.readyState === "complete") refresh(); else window.addEventListener("load", refresh, { once: true });
    return () => { off(); io?.disconnect(); clearTimeout(failsafe); window.removeEventListener("load", refresh); };
  }, []);
  return <div ref={root} className={className}>{children}</div>;
}
