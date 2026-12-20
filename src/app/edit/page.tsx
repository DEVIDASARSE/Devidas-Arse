import type { Metadata } from "next";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import Btn from "@/components/Btn";
import Parallax from "@/components/Parallax";
import SplitText from "@/components/SplitText";
import Magnetic from "@/components/Magnetic";
import Marquee from "@/components/Marquee";
import Tilt from "@/components/Tilt";
import Stats from "@/components/Stats";
import ContactBlock from "@/components/ContactBlock";
import JsonLd from "@/components/JsonLd";
import { editGraph } from "@/lib/schema";
import VideoShowcase from "@/components/VideoShowcase";
import Orb3D from "@/components/Orb3D";
import { Flow, TimelineViz, Timecode } from "@/components/EditorBits";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: { absolute: "Devidas Arse — Video Editor (Reels, YouTube, AI Content) · Bhopal" },
  description: "Video editing by Devidas Arse: 16:9 long-form edits, 9:16 reels and shorts, AI-assisted content. Showreel, services, workflow and how to start a project.",
  alternates: { canonical: "/edit" },
  openGraph: { title: "Devidas Arse — Video Editor", description: "Long-form edits, reels and AI-assisted video by Devidas Arse.", url: "/edit" },
};

const nav = [{ href: "#reel", label: "Reel" }, { href: "#films", label: "Films" }, { href: "#reels", label: "Reels" }, { href: "#services", label: "Services" }, { href: "#workflow", label: "Workflow" }, { href: "#contact", label: "Contact" }];

export default function Edit() {
  const { tools, services, process, platforms, ai, films, reels } = site.editor;
  const reel = { ...films[0], id: "s0", title: "Showreel", platform: "Showreel", tag: "Reel", src: site.reelUrl ?? films[0]?.src };
  return (
    <div id="top" className="page mode-edit">
      <JsonLd data={editGraph()} />
      <Header mode="edit" links={nav} />
      <Reveal>
        <main>
          <Parallax className="hero hero-ed">
            <div className="hero-lines" aria-hidden="true" />
            <div className="spot" data-follow aria-hidden="true" />
            <Orb3D shape="torus" className="hero-orb ed" trigger=".hero" />
            <p className="corner tl mono" data-reveal><b className="rec-dot">●</b> REC · <Timecode /></p>
            <p className="corner tr mono" data-reveal>16:9 · 9:16 · 24 FPS</p>
            <div className="stage ed-stage">
              <p className="tagline mono" data-reveal data-fade>VIDEO EDITOR · BHOPAL, INDIA</p>
              <SplitText as="h1" className="name" italic={[1]}>Stories, cut with intent.</SplitText>
              <p className="lede" data-reveal>Reels, YouTube films and AI-assisted promos,<br />paced for retention and polished in sound and colour.</p>
              <div className="cta-row" data-reveal>
                <Magnetic><Btn href="#reel" variant="main" arrow="dn" cursor="Play">Watch showreel</Btn></Magnetic>
                <Btn href="#contact" variant="link" arrow="ur">Start a video project</Btn>
              </div>
              <div className="ed-tl" data-reveal data-speed="-0.05"><TimelineViz /></div>
            </div>
            <p className="corner bl mono">SCROLL TO DISCOVER ↓</p>
            <p className="corner bc mono">{tools.join(" · ").toUpperCase()}</p>
            <p className="corner br mono">EXPORTING IN 4K</p>
          </Parallax>

          <section aria-label="At a glance" className="strip-wrap"><div className="wrap">
            <Stats className="strip" items={[
              { label: "Long-form films (16:9)", value: films.length }, { label: "Reels & shorts (9:16)", value: reels.length },
              { label: "Editing tools", value: tools.length }, { label: "Platforms delivered for", value: platforms.length },
            ]} />
          </div></section>

          <Marquee items={platforms} />

          <VideoShowcase films={films} reels={reels} reel={reel} />

          <section id="services" className="sec">
            <div className="wrap">
              <p className="eyebrow mono" data-reveal>Services</p>
              <SplitText className="h2 mt-4" italic={[2]}>What I edit</SplitText>
              <ul className="svc mt-12">
                {services.map(([t, d], i) => (
                  <li key={t} data-reveal><span className="mono muted">0{i + 1}</span><h3 className="serif">{t}</h3><p className="muted">{d}</p><span className="svc-arr" aria-hidden="true">↗</span></li>
                ))}
              </ul>
            </div>
          </section>

          <section id="workflow" className="sec">
            <div className="wrap">
              <p className="eyebrow mono" data-reveal>AI-assisted workflow</p>
              <SplitText className="h2 mt-4" italic={[0]}>AI speeds it up. Humans finish it.</SplitText>
              <div className="mt-14"><Flow steps={ai} /></div>
              <p className="eyebrow mono mt-24" data-reveal>From brief to export</p>
              <div className="mt-8 grid gap-4 md:grid-cols-5">
                {process.map((s, i) => (<Tilt key={s} data-reveal max={4}><div className="card p-5"><span className="mono dot text-sm">0{i + 1}</span><p className="serif mt-3 text-2xl">{s}</p></div></Tilt>))}
              </div>
              <div className="mt-16 grid gap-4 md:grid-cols-3">
                {tools.map((t) => (<Tilt key={t} data-reveal max={4}><div className="card tool"><p className="mono muted text-xs">TOOL</p><p className="serif text-3xl">{t}</p></div></Tilt>))}
              </div>
            </div>
          </section>

          <ContactBlock topic="video" title="Roll camera." />
        </main>
      </Reveal>
    </div>
  );
}
