"use client";
import Link from "next/link";

export default function ModeSwitch({ mode }: { mode: "dev" | "edit" }) {
  const target = mode === "dev" ? "/edit" : "/";
  return (
    <Link
      href={target}
      className={`switch mono ${mode === "edit" ? "is-edit" : ""}`}
      aria-label={mode === "dev" ? "Switch to the video editor portfolio" : "Switch to the developer portfolio"}
      data-cursor="Switch"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("mode-switch", { detail: target }));
      }}
    >
      <i className="thumb" aria-hidden="true" />
      <span className={mode === "dev" ? "on" : ""}>DEV</span>
      <span className={mode === "edit" ? "on" : ""}>EDIT</span>
    </Link>
  );
}
