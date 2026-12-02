"use client";
import { useEffect, useState } from "react";

export default function MotionToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    let off = false;
    try { off = localStorage.getItem("da-motion") === "off"; } catch { /* storage unavailable */ }
    document.documentElement.dataset.motion = off ? "off" : "on";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOn(!off);
  }, []);
  const toggle = () => {
    const next = !on; setOn(next); document.documentElement.dataset.motion = next ? "on" : "off";
    try { localStorage.setItem("da-motion", next ? "on" : "off"); } catch { /* ignore */ }
  };
  return (
    <button type="button" className="motion mono" onClick={toggle} aria-pressed={on} aria-label="Toggle motion effects" data-cursor={on ? "Pause" : "Play"}>
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">{on ? <path d="M2 1v8M8 1v8" stroke="currentColor" strokeWidth="1.6" /> : <path d="M2 1l7 4-7 4z" fill="currentColor" />}</svg>
      MOTION {on ? "ON" : "OFF"}
    </button>
  );
}
