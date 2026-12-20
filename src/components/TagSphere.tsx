"use client";
import { useEffect, useRef } from "react";
import { prefersReduced } from "@/lib/loaded";

/**
 * Interactive 3D skill globe: tags are placed on a sphere and projected with perspective each frame.
 * Drag (mouse or touch) to spin it; it keeps inertia and idles slowly. Plain DOM, so it works everywhere,
 * and the tag list stays readable for screen readers and search engines.
 */
export default function TagSphere({ items }: { items: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current; if (!el) return;
    const tags = [...el.querySelectorAll<HTMLElement>("li")];
    const n = tags.length, ga = Math.PI * (3 - Math.sqrt(5));
    const base = tags.map((_, i) => { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; return [Math.cos(th) * r, y, Math.sin(th) * r]; });
    let ax = 0.25, ay = 0, vx = 0.0018, vy = 0.003, drag = false, lx = 0, ly = 0, R = 200, raf = 0, visible = false;
    const size = () => { R = Math.min(el.clientWidth, 560) * (el.clientWidth < 500 ? 0.34 : 0.33); };
    const render = () => {
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      for (let i = 0; i < n; i++) {
        const [x0, y0, z0] = base[i];
        const x1 = cy * x0 + sy * z0, z1 = -sy * x0 + cy * z0;
        const y2 = cx * y0 - sx * z1, z2 = sx * y0 + cx * z1;
        const k = 1.9 / (1.9 - z2 * 0.9), o = (z2 + 1.2) / 2.2;
        const t = tags[i];
        t.style.transform = `translate3d(${x1 * R * k}px, ${y2 * R * k}px, 0) translate(-50%, -50%) scale(${k * 0.9})`;
        t.style.opacity = String(Math.max(0.12, Math.min(1, o)));
        t.style.zIndex = String(Math.round(z2 * 100) + 100);
        t.style.filter = z2 < -0.35 ? "blur(1px)" : "none";
      }
    };
    const tick = () => {
      raf = 0;
      if (!drag) { const idle = prefersReduced() ? 0 : 1; vx += (0.0012 * idle - vx) * 0.02; vy += (0.0025 * idle - vy) * 0.02; }
      ax += vx; ay += vy; ax = Math.max(-1.2, Math.min(1.2, ax));
      render();
      if (visible) raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };
    const down = (e: PointerEvent) => { drag = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); el.classList.add("grab"); };
    const move = (e: PointerEvent) => { if (!drag) return; vy = (e.clientX - lx) * 0.004; vx = -(e.clientY - ly) * 0.003; lx = e.clientX; ly = e.clientY; start(); };
    const up = () => { drag = false; el.classList.remove("grab"); };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    const ro = new ResizeObserver(() => { size(); render(); }); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }); io.observe(el);
    size(); render();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
  }, [items]);
  return (
    <div ref={root} className="tag-sphere" data-cursor="Drag">
      <span className="ts-core" aria-hidden="true" />
      <ul aria-label="Skills">{items.map((s) => <li key={s} className="mono">{s}</li>)}</ul>
      <p className="ts-hint mono" aria-hidden="true">DRAG TO SPIN ⟲</p>
    </div>
  );
}
