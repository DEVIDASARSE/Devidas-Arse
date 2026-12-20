/** Runs fn once the preloader has finished (or immediately if it already has). */
export function whenLoaded(fn: () => void) {
  if (document.documentElement.dataset.loaded === "1") { fn(); return () => {}; }
  window.addEventListener("loader:done", fn, { once: true });
  return () => window.removeEventListener("loader:done", fn);
}
/**
 * True only when the visitor switched "Motion" off with the on-page toggle. Cheap enough to call per frame.
 * The OS "reduce motion" setting is NOT used to kill animations any more: many phones switch it on silently
 * (battery saver, Samsung "Remove animations", Windows "Animation effects off"), which made the site look
 * broken on those devices. Instead, OS reduce-motion gets the gentle version (see `osReduced` + CSS).
 */
export const prefersReduced = () => document.documentElement.dataset.motion === "off";
export const osReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Weak device heuristic used to scale down canvas/WebGL work. */
export const lowPower = () => (navigator.hardwareConcurrency ?? 8) <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 3;
export const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
