"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";

const timecode = (s: number) => `00:00:0${Math.floor(s)}:${String(Math.floor((s % 1) * 24)).padStart(2, "0")}`;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Curtain() {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const pending = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onSwitch = (e: Event) => {
      const href = (e as CustomEvent<string>).detail;
      if (pending.current) return;
      if (reduced()) { router.push(href); return; }
      pending.current = true;
      const label = el.querySelector<HTMLElement>("[data-label]");
      const time = el.querySelector<HTMLElement>("[data-tc]");
      if (label) label.textContent = href === "/" ? "EXPORTING · 100%" : "ENTERING THE CUTTING ROOM";
      const t = { v: 0 };
      tl.current = gsap.timeline()
        .set(el, { display: "block", pointerEvents: "auto" })
        .fromTo(el.querySelectorAll("[data-panel]"), { scaleY: 0 }, { scaleY: 1, transformOrigin: "bottom", duration: 0.7, ease: "expo.inOut", stagger: 0.1 })
        .fromTo(el.querySelector("[data-razor]"), { xPercent: 0, left: "0%" }, { left: "100%", duration: 0.9, ease: "power3.inOut" }, 0)
        .to(el.querySelector("[data-in]"), { opacity: 1, duration: 0.3 }, 0.6)
        .to(t, { v: 2, duration: 1, ease: "none", onUpdate: () => { if (time) time.textContent = timecode(t.v); } }, 0.6)
        .add(() => router.push(href), 1.6)
        .add(() => { gsap.delayedCall(6, () => { if (pending.current) window.location.assign(href); }); }, 1.6);
    };
    window.addEventListener("mode-switch", onSwitch);
    return () => window.removeEventListener("mode-switch", onSwitch);
  }, [router]);

  useEffect(() => {
    const el = root.current;
    if (!el || !pending.current) return;
    tl.current?.kill();
    tl.current = gsap.timeline({ onComplete: () => { pending.current = false; gsap.set(el, { display: "none", pointerEvents: "none" }); } })
      .to(el.querySelector("[data-in]"), { opacity: 0, duration: 0.3 })
      .to(el.querySelectorAll("[data-panel]"), { scaleY: 0, transformOrigin: "top", duration: 0.7, ease: "expo.inOut", stagger: 0.1 }, 0.1);
  }, [pathname]);

  useEffect(() => () => { tl.current?.kill(); }, []);

  return (
    <div ref={root} className="curtain" aria-hidden="true">
      <div data-panel style={{ left: 0 }} /><div data-panel style={{ left: "33.25%" }} /><div data-panel style={{ left: "66.5%" }} />
      <div data-razor className="razor" />
      <div data-in className="curtain-in">
        <p data-tc className="mono" style={{ fontSize: "clamp(1.6rem,6vw,3rem)" }}>00:00:00:00</p>
        <p data-label className="mono" style={{ fontSize: ".8rem", letterSpacing: ".25em", color: "#C9A96E" }} />
      </div>
    </div>
  );
}
