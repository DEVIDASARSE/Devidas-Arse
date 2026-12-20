"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReduced } from "@/lib/loaded";
import type { Ratio, Video } from "@/data/site";
import { driveId, drivePreview, driveThumb } from "@/lib/drive";

const RATIO: Record<Ratio, [number, number]> = { "16:9": [16, 9], "9:16": [9, 16], "4:5": [4, 5], "1:1": [1, 1] };
const ytId = (v: Video) => (v.youtube && /^[\w-]{6,20}$/.test(v.youtube) ? v.youtube : null);
const playable = (v: Video) => !!(v.src || driveId(v.drive) || ytId(v));
/** Aspect-ratio variables used by the card frame and the lightbox so nothing is cropped or stretched. */
const shape = (r: Ratio) => ({ "--ar": RATIO[r].join("/"), "--r": RATIO[r][0] / RATIO[r][1] }) as CSSProperties;

/** Lazy thumbnail; vanishes cleanly if it can't load (e.g. file not shared publicly). */
function Thumb({ src }: { src: string }) {
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { const el = ref.current; if (el?.complete && el.naturalWidth === 0) setBad(true); }, []); // error may fire before hydration
  if (bad) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}

function Poster({ v }: { v: Video }) {
  const id = driveId(v.drive), yt = ytId(v);
  const thumb = v.poster ?? (id ? driveThumb(id, RATIO[v.ratio][0] > RATIO[v.ratio][1] ? 800 : 480) : yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null);
  return (
    <div className={`vposter r${v.id.charCodeAt(1) % 4}`}>
      <i className="vp-grid" />
      {thumb && <Thumb src={thumb} />}
      {v.id === "s0" && <span className="vp-title serif">{v.title}</span>}
    </div>
  );
}

const touchy = () => typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

function Card({ v, onOpen, live = true }: { v: Video; onOpen: (v: Video) => void; live?: boolean }) {
  const vid = useRef<HTMLVideoElement>(null);
  const loop = v.preview ?? v.src;
  useEffect(() => { // phones have no hover: play the GIF-style loop while the card is on screen; always pause once it leaves
    const el = vid.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || !live) el.pause();
      else if (touchy() && document.documentElement.dataset.motion !== "off") el.play().catch(() => {});
    }, { threshold: 0.4 });
    io.observe(el); return () => io.disconnect();
  }, [live]);
  return (
    <button type="button" className="vcard" style={shape(v.ratio)} onClick={() => onOpen(v)} data-cursor="Play"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") vid.current?.play().catch(() => {}); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") { const el = vid.current; if (el) { el.pause(); el.currentTime = 0; } } }}>
      <span className="sr-only">Play video: </span>
      <div className="vframe" aria-hidden="true">
        <Poster v={v} />
        {loop && <video ref={vid} className="vloop" src={loop} poster={v.poster} muted loop playsInline preload="none" disablePictureInPicture
          onPlaying={(e) => e.currentTarget.classList.add("on")} onPause={(e) => e.currentTarget.classList.remove("on")} />}
        <span className="rec mono"><b />{v.ratio}</span>
        <span className="vplay" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l14-8z" /></svg></span>
        {!playable(v) && <span className="soon mono">VIDEO COMING SOON</span>}
        {v.length && v.length !== "00:00" && <span className="len mono">{v.length}</span>}
      </div>
      <div className="vmeta"><span className="mono eyebrow">{v.platform}</span><h3 className="serif">{v.title}</h3><span className="chip mono">{v.tag}</span></div>
    </button>
  );
}

/** Plays one video: native <video> (MP4/WebM), a YouTube embed, or Google's own Drive player (branding/controls untouched). */
function Player({ v }: { v: Video }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [native, setNative] = useState(!!v.src);
  const id = driveId(v.drive), yt = ytId(v);
  useEffect(() => { // embeds give no error event, so treat a very slow load as a failure the visitor can retry
    const t = setTimeout(() => setState((s) => (s === "loading" ? "error" : s)), 15000);
    return () => clearTimeout(t);
  }, [attempt]);
  const retry = () => { setState("loading"); setAttempt((a) => a + 1); };
  const ready = () => setState("ready");
  return (
    <>
      {native && v.src ? (
        <video key={attempt} controls playsInline preload="metadata" poster={v.poster} autoFocus
          ref={(el) => { el?.play().catch(() => {}); }} /* autoplay can be blocked: native controls remain */
          onLoadedData={ready} onPlaying={ready} onWaiting={() => setState("loading")} onError={() => { if (id) { setNative(false); setState("loading"); } else setState("error"); }}>
          {v.srcWebm && <source src={v.srcWebm} type="video/webm" />}
          <source src={v.src} type="video/mp4" />
        </video>
      ) : yt ? (
        <iframe key={attempt} src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1&playsinline=1&autoplay=1`} title={v.title} loading="lazy" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen onLoad={ready} />
      ) : id ? (
        <iframe key={attempt} src={drivePreview(id)} title={v.title} loading="lazy" allow="autoplay; fullscreen" allowFullScreen onLoad={ready} />
      ) : (
        <div className="lb-soon"><p className="serif">{v.title}</p><p className="muted mono">Add a Drive share link (<code>drive</code>), a YouTube ID or an MP4 <code>src</code> for this item in <code>src/data/site.ts</code>.</p></div>
      )}
      {state === "loading" && playable(v) && <span className="vspin" role="status" aria-label="Loading video" />}
      {state === "error" && (
        <div className="lb-err" role="alert">
          <p>This video is taking too long to load.</p>
          <div className="flex flex-wrap justify-center gap-3"><button type="button" className="btn btn-main btn-sm" onClick={retry}>Try again</button>
            {id && <a className="btn btn-ghost btn-sm" href={`https://drive.google.com/file/d/${id}/view`} target="_blank" rel="noopener noreferrer">Open original</a>}</div>
        </div>
      )}
    </>
  );
}

function Lightbox({ v, onClose }: { v: Video | null; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!v) return;
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    document.querySelectorAll("video").forEach((el) => { if (!box.current?.contains(el)) el.pause(); }); // one video at a time
    box.current?.querySelector<HTMLElement>(".lb-x")?.focus();
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const f = [...(box.current?.querySelectorAll<HTMLElement>("button, a[href], video[controls], iframe") ?? [])];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", keys);
    return () => { window.removeEventListener("keydown", keys); document.documentElement.style.overflow = ""; prev?.focus(); };
  }, [v, onClose]);
  if (!v) return null;
  return (
    <div ref={box} className="lb" role="dialog" aria-modal="true" aria-label={v.title} onClick={onClose}>
      <button type="button" className="lb-x lg mono" onClick={onClose} aria-label="Close video">CLOSE ✕</button>
      <div className={`lb-in lg-edge${!v.src && !ytId(v) && driveId(v.drive) ? " is-drive" : ""}${RATIO[v.ratio][0] < RATIO[v.ratio][1] ? " is-tall" : ""}`} style={shape(v.ratio)} onClick={(e) => e.stopPropagation()}><Player v={v} /></div>
    </div>
  );
}

/** 3D coverflow for vertical reels: swipe/drag, arrows or keyboard to browse; tap the centre card to play. */
function Coverflow({ items, onOpen }: { items: Video[]; onOpen: (v: Video) => void }) {
  const [active, setActive] = useState(Math.min(1, items.length - 1));
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const go = (d: number) => setActive((a) => Math.max(0, Math.min(items.length - 1, a + d)));
  return (
    <div className="cflow" role="region" aria-roledescription="carousel" aria-label="Reels" tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      onPointerDown={(e) => { drag.current = { x: e.clientX, moved: false }; }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); d.x = e.clientX; d.moved = true; } }}
      onPointerUp={() => { setTimeout(() => { drag.current = null; }, 0); }} onPointerCancel={() => { drag.current = null; }}>
      <div className="cflow-stage">
        {items.map((v, i) => {
          const o = i - active, a = Math.abs(o);
          return (
            <div key={v.id} className={`cflow-item${o === 0 ? " on" : ""}`} aria-hidden={a > 2}
              style={{ "--o": o, "--a": a, zIndex: 50 - a } as CSSProperties}
              onClickCapture={(e) => { if (drag.current?.moved || o !== 0) { e.preventDefault(); e.stopPropagation(); if (o !== 0 && !drag.current?.moved) setActive(i); } }}>
              <Card v={v} onOpen={onOpen} live={o === 0} />
            </div>
          );
        })}
      </div>
      <div className="cflow-nav">
        <button type="button" className="lg cflow-btn" onClick={() => go(-1)} disabled={active === 0} aria-label="Previous reel">←</button>
        <span className="mono muted">{String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
        <button type="button" className="lg cflow-btn" onClick={() => go(1)} disabled={active === items.length - 1} aria-label="Next reel">→</button>
      </div>
    </div>
  );
}

export default function VideoShowcase({ films, reels, reel }: { films: Video[]; reels: Video[]; reel: Video }) {
  const [open, setOpen] = useState<Video | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.fromTo(".reel-big", { scale: 0.86, rotateX: 18, transformPerspective: 1200 }, { scale: 1, rotateX: 0, ease: "none", scrollTrigger: { trigger: ".reel-big", start: "top 95%", end: "top 30%", scrub: true } });
    gsap.utils.toArray<HTMLElement>(".film-3d").forEach((n) => {
      const d = parseFloat(getComputedStyle(n).getPropertyValue("--d")) || 1;
      gsap.fromTo(n, { rotateY: 14 * d, rotateX: 8, z: -120, transformPerspective: 1100 }, { rotateY: 0, rotateX: 0, z: 0, ease: "none", scrollTrigger: { trigger: n, start: "top 98%", end: "top 55%", scrub: true } });
    });
  }, { scope: root });
  return (
    <div ref={root}>
      <section id="reel" className="sec">
        <div className="wrap">
          <p className="eyebrow mono" data-reveal>Showreel</p>
          <div className="reel-big-wrap"><button type="button" className="reel-big" onClick={() => setOpen(reel)} data-cursor="Play">
            <span className="sr-only">Play showreel</span>
            <Poster v={reel} />{reel.preview && <video className="vloop on" src={reel.preview} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />}<span className="vplay lg" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l14-8z" /></svg></span>
            <span className="rec mono"><b />SHOWREEL</span>{!playable(reel) && <span className="soon mono">SHOWREEL COMING SOON</span>}
          </button></div>
        </div>
      </section>
      <section id="films" className="sec">
        <div className="wrap">
          <p className="eyebrow mono" data-reveal>Long-form</p>
          <h2 className="h2 mt-4" data-reveal>Long-form <em>edits</em></h2>
          <div className="films-grid mt-12">{films.map((v, i) => <div key={v.id} data-reveal><div className="film-3d" style={{ "--d": i % 2 ? 1 : -1 } as CSSProperties}><Card v={v} onOpen={setOpen} /></div></div>)}</div>
        </div>
      </section>
      <section id="reels" className="sec">
        <div className="wrap">
          <p className="eyebrow mono" data-reveal>Vertical</p>
          <h2 className="h2 mt-4" data-reveal>Reels that <em>stop the scroll</em></h2>
          <div className="mt-12" data-reveal><Coverflow items={reels} onOpen={setOpen} /></div>
        </div>
      </section>
      <Lightbox v={open} onClose={() => setOpen(null)} />
    </div>
  );
}
