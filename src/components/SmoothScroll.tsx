"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function SmoothScroll() {
  useEffect(() => {
    if (document.documentElement.dataset.motion === "off") return;
    // Touch devices keep native (momentum) scrolling; Lenis only smooths wheel/trackpad.
    const lenis = new Lenis({ anchors: { offset: -80 }, lerp: 0.075, wheelMultiplier: 0.95, smoothWheel: true, syncTouch: false });
    document.documentElement.classList.add("lenis-on");
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  return null;
}
