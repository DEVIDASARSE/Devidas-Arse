"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { finePointer, prefersReduced } from "@/lib/loaded";

const HOT = "a,button,[data-cursor],input,textarea,select,summary";

/**
 * Luxury cursor: a crisp gold dot, a lagging glass ring that grows and shows a label over links,
 * a soft golden glow, and a fading trail of gold dust that follows the mouse (canvas, ~60 particles max).
 * Desktop/mouse only; switches off with the MOTION toggle.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null), glow = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!finePointer() || !dot.current || !ring.current || !glow.current || !cv.current) return;
    const d = dot.current, r = ring.current, g = glow.current, canvas = cv.current, ctx = canvas.getContext("2d");
    document.documentElement.classList.add("has-cursor");
    const q = (el: Element, p: string, t: number) => gsap.quickTo(el, p, { duration: t, ease: "power3.out" });
    const dx = q(d, "x", 0.08), dy = q(d, "y", 0.08), rx = q(r, "x", 0.45), ry = q(r, "y", 0.45), gx = q(g, "x", 0.9), gy = q(g, "y", 0.9);
    type P = { x: number; y: number; vx: number; vy: number; life: number; s: number };
    const parts: P[] = []; let lx = -1, ly = -1, raf = 0, dpr = 1;
    const fit = () => { dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; };
    fit(); window.addEventListener("resize", fit);
    const draw = () => {
      raf = 0; if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life -= 0.022; p.x += p.vx; p.y += p.vy; p.vy += 0.02;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = p.life * 0.85; ctx.fillStyle = p.s > 0.6 ? "#F3E2B8" : "#C9A96E";
        ctx.beginPath(); ctx.arc(p.x, p.y, 0.6 + p.s * 1.8 * p.life, 0, 6.283); ctx.fill();
      }
      if (parts.length) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      gsap.set([d, r, g], { opacity: 1 });
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); gx(e.clientX); gy(e.clientY);
      if (!prefersReduced() && lx >= 0) {
        const dist = Math.hypot(e.clientX - lx, e.clientY - ly), n = Math.min(4, Math.floor(dist / 9));
        for (let i = 0; i < n && parts.length < 70; i++) {
          const t = i / Math.max(1, n);
          parts.push({ x: lx + (e.clientX - lx) * t, y: ly + (e.clientY - ly) * t, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, life: 1, s: Math.random() });
        }
        if (!raf && parts.length) raf = requestAnimationFrame(draw);
      }
      lx = e.clientX; ly = e.clientY;
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest<HTMLElement>(HOT);
      const label = t?.dataset.cursor ?? "";
      r.classList.toggle("big", !!t); r.classList.toggle("label", !!label);
      r.textContent = label;
    };
    const down = () => gsap.to(r, { scale: 0.82, duration: 0.2 }), up = () => gsap.to(r, { scale: 1, duration: 0.5, ease: "elastic.out(1, .5)" });
    const leave = () => gsap.set([d, r, g], { opacity: 0 });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over);
    window.addEventListener("pointerdown", down); window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <>
      <canvas ref={cv} className="cur-trail" aria-hidden="true" />
      <div ref={glow} className="cur-glow" aria-hidden="true" />
      <div ref={dot} className="cur-dot" aria-hidden="true" />
      <div ref={ring} className="cur-ring mono" aria-hidden="true" />
    </>
  );
}
