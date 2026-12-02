"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReduced } from "@/lib/loaded";
import type { Video } from "@/data/site";
import { driveId, drivePreview, driveThumb } from "@/lib/drive";

const playable = (v: Video) => !!(v.src || driveId(v.drive));

/** Lazy thumbnail that disappears cleanly if it can't load (e.g. file not shared publicly). */
function Thumb({ src }: { src: string }) {
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current; // an error can fire before hydration attaches onError
    if (el && el.complete && el.naturalWidth === 0) setBad(true);
  }, []);
  if (bad) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}

function Poster({ v }: { v: Video }) {
  const id = driveId(v.drive);
  const thumb = v.poster ?? (id ? driveThumb(id, v.ratio === "9:16" ? 480 : 800) : null);
  return (
    <div className={`vposter r${v.id.charCodeAt(1) % 4}`}>
      <i className="vp-grid" />
      {thumb && <Thumb src={thumb} />}
      {v.id === "s0" && <span className="vp-title serif">{v.title}</span>}
    </div>
  );
}

function Card({ v, onOpen }: { v: Video; onOpen: (v: Video) => void }) {
  const vid = useRef<HTMLVideoElement>(null);
  return (
    <button type="button" className={`vcard ${v.ratio === "9:16" ? "reel-c" : "film-c"}`} onClick={() => onOpen(v)} aria-label={`Play ${v.title}`} data-cursor="Play"
      onPointerEnter={() => { vid.current?.play().catch(() => {}); }} onPointerLeave={() => { vid.current?.pause(); }}>
      <div className="vframe">
        <Poster v={v} />
        {v.src && <video ref={vid} src={v.src} muted loop playsInline preload="metadata" />}
        <span className="rec mono"><b />{v.ratio}</span>
        <span className="vplay" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l14-8z" /></svg></span>
        {!playable(v) && <span className="soon mono">VIDEO COMING SOON</span>}
        <span className="len mono">{v.length}</span>
      </div>
      <div className="vmeta"><span className="mono eyebrow">{v.platform}</span><h3 className="serif">{v.title}</h3><span className="chip mono">{v.tag}</span></div>
    </button>
  );
}

function Lightbox({ v, onClose }: { v: Video | null; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!v) return;
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden"; ref.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; prev?.focus(); };
  }, [v, onClose]);
  if (!v) return null;
  return (
    <div ref={ref} className="lb" role="dialog" aria-modal="true" aria-label={v.title} tabIndex={-1} onClick={onClose}>
      <div className={`lb-in ${v.ratio === "9:16" ? "tall" : ""}`} onClick={(e) => e.stopPropagation()}>
        {v.src ? <video src={v.src} controls autoPlay playsInline poster={v.poster} />
          : driveId(v.drive) ? <iframe src={drivePreview(driveId(v.drive)!)} title={v.title} loading="lazy" allow="autoplay; fullscreen" allowFullScreen />
          : <div className="lb-soon"><p className="serif">{v.title}</p><p className="muted mono">Add a Drive share link as <code>drive</code> (or a <code>src</code> file) for this item in <code>src/data/site.ts</code>.</p></div>}
      </div>
      <button type="button" className="lb-x mono" onClick={onClose} aria-label="Close video">CLOSE ✕</button>
    </div>
  );
}

export default function VideoShowcase({ films, reels, reel }: { films: Video[]; reels: Video[]; reel: Video }) {
  const [open, setOpen] = useState<Video | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.fromTo(".reel-big", { scale: 0.82, borderRadius: 56 }, { scale: 1, borderRadius: 18, ease: "none", scrollTrigger: { trigger: ".reel-big", start: "top 95%", end: "top 25%", scrub: true } });
  }, { scope: root });
  return (
    <div ref={root}>
      <section id="reel" className="sec">
        <div className="wrap">
          <p className="eyebrow mono" data-reveal>Showreel</p>
          <div className="reel-big-wrap"><button type="button" className="reel-big" onClick={() => setOpen(reel)} data-cursor="Play" aria-label="Play showreel">
            <Poster v={reel} /><span className="vplay lg" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l14-8z" /></svg></span>
            <span className="rec mono"><b />SHOWREEL · 16:9</span>{!playable(reel) && <span className="soon mono">SHOWREEL COMING SOON</span>}
          </button></div>
        </div>
      </section>
      <section id="films" className="sec">
        <div className="wrap">
          <p className="eyebrow mono" data-reveal>Long-form · 16:9</p>
          <h2 className="h2 mt-4" data-reveal>Long-form <em>edits</em></h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">{films.map((v) => <div key={v.id} data-reveal><Card v={v} onOpen={setOpen} /></div>)}</div>
        </div>
      </section>
      <section id="reels" className="sec">
        <div className="wrap">
          <p className="eyebrow mono" data-reveal>Vertical · 9:16</p>
          <h2 className="h2 mt-4" data-reveal>Reels that <em>stop the scroll</em></h2>
          <div className="reels-grid mt-12" style={{ "--n": Math.min(reels.length, 4) } as React.CSSProperties}>{reels.map((v) => <div key={v.id} data-reveal><Card v={v} onOpen={setOpen} /></div>)}</div>
        </div>
      </section>
      <Lightbox v={open} onClose={() => setOpen(null)} />
    </div>
  );
}
