/** Runs fn once the preloader has finished (or immediately if it already has). */
export function whenLoaded(fn: () => void) {
  if (document.documentElement.dataset.loaded === "1") { fn(); return () => {}; }
  window.addEventListener("loader:done", fn, { once: true });
  return () => window.removeEventListener("loader:done", fn);
}
/** True when the OS asks for reduced motion OR the visitor switched "Motion" off. Cheap enough to call per frame. */
export const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
export const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
