"use client";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { finePointer, prefersReduced, whenLoaded } from "@/lib/loaded";

const R = 120;
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
type Dot = { x: number; y: number; r: number; s: number; row: number; b: number };

/**
 * The portrait is shown as a crisp, full-quality photo. On hover a halftone-dot lens opens under the
 * cursor, and on scroll the whole photo dissolves into dots that drift apart (fully reversible).
 */
export default function Halftone({ src, label, trigger }: { src: string; label: string; trigger: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = cv.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4; // fewer, larger dots and a lower pixel ratio on weaker devices
    const CELL = low ? 9 : 6;
    const st = { scroll: 0, hover: 0, mx: -999, my: -999, dirty: true };
    let dots: Dot[] = [], w = 0, h = 0, dpr = 1, alive = true, photo: HTMLCanvasElement | null = null;
    const img = new Image(); img.decoding = "async";

    const build = () => {
      w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h || !img.complete || !img.naturalWidth) return;
      dpr = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const ch = img.naturalHeight * 0.98, cw = Math.min(img.naturalWidth, ch * (w / h)), sx = Math.max(0, Math.min(img.naturalWidth - cw, img.naturalWidth * 0.5 - cw / 2)), sy = img.naturalHeight * 0.01;
      // 1) full-resolution photo with a soft elliptical + bottom fade mask
      photo = document.createElement("canvas"); photo.width = canvas.width; photo.height = canvas.height;
      const pc = photo.getContext("2d")!; pc.imageSmoothingQuality = "high";
      pc.drawImage(img, sx, sy, cw, ch, 0, 0, photo.width, photo.height);
      pc.globalCompositeOperation = "destination-in";
      pc.save(); pc.translate(photo.width * 0.5, photo.height * 0.46); pc.scale(photo.width * 0.49, photo.height * 0.64);
      const g = pc.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "#000"); g.addColorStop(0.5, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
      pc.fillStyle = g; pc.fillRect(-1, -1, 2, 2); pc.restore();
      const fade = pc.createLinearGradient(0, photo.height * 0.7, 0, photo.height); fade.addColorStop(0, "#000"); fade.addColorStop(1, "rgba(0,0,0,0)");
      pc.fillStyle = fade; pc.fillRect(0, 0, photo.width, photo.height);
      // Lift pure-black pixels to the page colour (#0A0A0B) so the photo's background never shows as a darker box.
      try {
        const id = pc.getImageData(0, 0, photo.width, photo.height), px0 = id.data;
        for (let k = 0; k < px0.length; k += 4) { if (px0[k] < 10) px0[k] = 10; if (px0[k + 1] < 10) px0[k + 1] = 10; if (px0[k + 2] < 11) px0[k + 2] = 11; }
        pc.putImageData(id, 0, 0);
      } catch { /* tainted canvas: skip */ }
      // 2) halftone dots sampled from the masked photo
      const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL);
      const o = document.createElement("canvas"); o.width = cols; o.height = rows;
      const oc = o.getContext("2d", { willReadFrequently: true })!; oc.drawImage(photo, 0, 0, cols, rows);
      const px = oc.getImageData(0, 0, cols, rows).data; dots = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = (j * cols + i) * 4, A = px[k + 3] / 255, L = (0.2126 * px[k] + 0.7152 * px[k + 1] + 0.0722 * px[k + 2]) / 255;
        const r = CELL * 0.66 * Math.pow(Math.min(1, Math.max(0, L * 1.4 - 0.05)), 0.8) * A;
        if (r < 0.4) continue;
        dots.push({ x: (i + 0.5) * CELL, y: (j + 0.5) * CELL, r, s: hash(i * 31 + j * 17), row: j, b: L > 0.6 ? 2 : L > 0.3 ? 1 : 0 });
      }
      st.dirty = true;
    };

    const COL = ["rgba(176,164,138,.9)", "rgba(222,212,190,.95)", "rgba(246,240,226,1)"];
    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!photo) return;
      const k = st.scroll, hov = st.hover;
      const pa = 1 - smooth(0, 0.5, k);
      if (pa > 0.001) { ctx.globalAlpha = pa; ctx.drawImage(photo, 0, 0); ctx.globalAlpha = 1; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (hov > 0.01) { // dark lens so the dots read clearly over the photo
        const g = ctx.createRadialGradient(st.mx, st.my, 0, st.mx, st.my, R); g.addColorStop(0, `rgba(10,10,11,${0.82 * hov})`); g.addColorStop(0.7, `rgba(10,10,11,${0.6 * hov})`); g.addColorStop(1, "rgba(10,10,11,0)");
        ctx.fillStyle = g; ctx.fillRect(st.mx - R, st.my - R, R * 2, R * 2);
      }
      const base = smooth(0.08, 0.5, k), gone = smooth(0.55, 1, k);
      for (let b = 0; b < 3; b++) {
        ctx.fillStyle = COL[b]; ctx.beginPath();
        for (const d of dots) {
          let f = 0, dx = 0, dy = 0;
          if (hov > 0.01) { dx = d.x - st.mx; dy = d.y - st.my; const dist = Math.hypot(dx, dy); f = Math.max(0, 1 - dist / R) * hov; if (f > 0) { const n = dist || 1; dx = (dx / n) * f * 8; dy = (dy / n) * f * 8; } else { dx = dy = 0; } }
          const s = Math.max(base, f); if (d.b !== b || s < 0.03) continue;
          const sc = s * (1 - gone) * (1 + f * 0.25); if (sc < 0.03) continue;
          const x = d.x + dx + (hash(d.row) - 0.5) * gone * 320, y = d.y + dy - gone * (60 + d.s * 220), r = d.r * sc;
          ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832);
        }
        ctx.fill();
      }
    };

    const tick = () => { if (alive && st.dirty) { st.dirty = false; draw(); } };
    // The photo is drawn once; the intro is a CSS opacity fade (compositor-only) instead of per-frame canvas redraws.
    img.onload = () => { build(); whenLoaded(() => canvas.classList.add("in")); };
    img.src = src;
    gsap.ticker.add(tick);
    const ro = new ResizeObserver(build); ro.observe(canvas);
    const fine = finePointer(); let target = 0;
    const move = (e: PointerEvent) => {
      if (!fine || prefersReduced()) return;
      const b = canvas.getBoundingClientRect(), inside = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
      if (inside) { st.mx = e.clientX - b.left; st.my = e.clientY - b.top; st.dirty = true; }
      const to = inside ? 1 : 0;
      if (to !== target) { target = to; gsap.to(st, { hover: to, duration: inside ? 0.5 : 0.7, ease: "power3.out", overwrite: "auto", onUpdate: () => { st.dirty = true; } }); }
    };
    window.addEventListener("pointermove", move);
    const trig = ScrollTrigger.create({ trigger, start: "top top", end: "+=75%", scrub: 0.5, onUpdate: (s) => { st.scroll = s.progress; st.dirty = true; } });
    return () => { alive = false; gsap.ticker.remove(tick); ro.disconnect(); trig.kill(); gsap.killTweensOf(st); window.removeEventListener("pointermove", move); };
  }, [src, trigger]);
  return <canvas ref={cv} className="halftone" role="img" aria-label={label} />;
}
