"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { finePointer, prefersReduced } from "@/lib/loaded";

/** Children with data-depth follow the pointer; data-speed drifts on scroll. */
export default function Parallax({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-speed]", el).forEach((n) =>
      gsap.to(n, { yPercent: parseFloat(n.dataset.speed!) * 100, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } }));
    gsap.utils.toArray<HTMLElement>("[data-fade]", el).forEach((n) =>
      gsap.to(n, { opacity: 0.28, y: -30, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "+=75%", scrub: true } }));
    if (!finePointer()) return;
    const follow = el.querySelector<HTMLElement>("[data-follow]");
    gsap.set(follow, { xPercent: -50, yPercent: -50 });
    const fx = follow ? gsap.quickTo(follow, "x", { duration: 1.6, ease: "power3.out" }) : null, fy = follow ? gsap.quickTo(follow, "y", { duration: 1.6, ease: "power3.out" }) : null;
    const tilts = gsap.utils.toArray<HTMLElement>("[data-tilt]", el).map((n) => { gsap.set(n, { transformPerspective: 900 }); return { ry: gsap.quickTo(n, "rotationY", { duration: 1, ease: "power3.out" }), rx: gsap.quickTo(n, "rotationX", { duration: 1, ease: "power3.out" }) }; });
    const items = gsap.utils.toArray<HTMLElement>("[data-depth]", el).map((n) => ({
      d: parseFloat(n.dataset.depth!), slow: n.hasAttribute("data-lag"),
      x: gsap.quickTo(n, "x", { duration: n.hasAttribute("data-lag") ? 2 : 1.2, ease: "power3.out" }),
      y: gsap.quickTo(n, "y", { duration: n.hasAttribute("data-lag") ? 2 : 1.2, ease: "power3.out" }),
    }));
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect(), px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
      items.forEach((i) => { i.x(px * i.d); i.y(py * i.d); });
      fx?.((e.clientX - (b.left + b.width / 2)) * 0.8); fy?.((e.clientY - (b.top + b.height * 0.42)) * 0.8);
      tilts.forEach((t) => { t.ry(px * 8); t.rx(-py * 6); });
    };
    const leave = () => { items.forEach((i) => { i.x(0); i.y(0); }); fx?.(0); fy?.(0); tilts.forEach((t) => { t.ry(0); t.rx(0); }); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, { scope: root });
  return <section ref={root} className={className}>{children}</section>;
}
