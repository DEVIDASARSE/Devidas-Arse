"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import ModeSwitch from "./ModeSwitch";
import Btn from "./Btn";

export default function Header({ mode, links }: { mode: "dev" | "edit"; links: { href: string; label: string }[] }) {
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => { const y = window.scrollY; setHide(y > last && y > 140); last = y; };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <header className={`pill ${hide && !open ? "hide" : ""}`}>
        <Link href={mode === "dev" ? "/" : "/edit"} className="brand" aria-label="Devidas Arse — home">Devidas <em>Arse</em></Link>
        <nav aria-label="Sections" className="pill-nav hidden md:flex">
          {links.map((l) => <a key={l.href} href={l.href} className="u-link">{l.label}</a>)}
        </nav>
        <div className="flex items-center gap-2.5">
          <ModeSwitch mode={mode} />
          <span className="hidden md:inline-flex"><Btn href="#contact" variant="ghost" small arrow="ur">Let’s talk</Btn></span>
          <button type="button" className="menu-btn md:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}><span /><span /></button>
        </div>
      </header>
      <div id="mobile-menu" className={`menu ${open ? "open" : ""}`} aria-hidden={!open}>
        <nav aria-label="Mobile sections">
          {links.map((l, i) => (
            <a key={l.href} href={l.href} tabIndex={open ? 0 : -1} style={{ transitionDelay: open ? `${0.25 + i * 0.07}s` : "0s" }} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
        </nav>
      </div>
    </>
  );
}
