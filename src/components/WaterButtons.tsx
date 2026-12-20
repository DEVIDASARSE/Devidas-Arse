"use client";
import { useEffect } from "react";
import { prefersReduced } from "@/lib/loaded";

/** Elements that get the water effect. */
const SEL = ".btn, .pill, .cflow-btn, .chip-f, .lb-x, .chat-teaser, .motion, .mode-switch a, .hdr-cta, .chat-send, .chat-chip";

/**
 * Water effect for buttons: a liquid wave rises inside the button on hover (pure CSS, see globals.css .wv),
 * and ripples spread from the pointer while it moves over the button and on every click or tap.
 */
export default function WaterButtons() {
  useEffect(() => {
    const last = new WeakMap<Element, number>();
    const ensureWave = (el: HTMLElement) => {
      if (el.querySelector(":scope > .wv")) return;
      const w = document.createElement("span");
      w.className = "wv"; w.setAttribute("aria-hidden", "true");
      w.innerHTML = "<i></i><i></i>";
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.prepend(w);
      el.classList.add("water");
    };
    const ripple = (el: HTMLElement, x: number, y: number, big: boolean) => {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(Math.max(x - r.left, r.right - x), Math.max(y - r.top, r.bottom - y)) * 2;
      const s = document.createElement("span");
      s.className = big ? "wr big" : "wr"; s.setAttribute("aria-hidden", "true");
      s.style.cssText = `left:${x - r.left}px;top:${y - r.top}px;width:${big ? d : d * 0.55}px;height:${big ? d : d * 0.55}px`;
      (el.querySelector(":scope > .wv") ?? el).appendChild(s);
      s.addEventListener("animationend", () => s.remove(), { once: true });
      setTimeout(() => s.remove(), 1600);
    };
    const target = (e: Event) => (e.target as Element | null)?.closest?.(SEL) as HTMLElement | null;
    const over = (e: PointerEvent) => { const el = target(e); if (el) ensureWave(el); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || prefersReduced()) return;
      const el = target(e); if (!el) return;
      const now = performance.now();
      if (now - (last.get(el) ?? 0) < 140) return;
      last.set(el, now);
      ripple(el, e.clientX, e.clientY, false);
    };
    const down = (e: PointerEvent) => {
      if (prefersReduced()) return;
      const el = target(e); if (!el) return;
      ensureWave(el); ripple(el, e.clientX, e.clientY, true);
    };
    // Waves are added up front too, so touch devices (no hover) still get them on tap.
    const prime = () => document.querySelectorAll<HTMLElement>(SEL).forEach(ensureWave);
    prime();
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(prime); });
    let raf = 0;
    mo.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    return () => {
      mo.disconnect(); cancelAnimationFrame(raf);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", down);
    };
  }, []);
  return null;
}
