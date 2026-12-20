import Image from "next/image";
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
import Halftone from "@/components/Halftone";
import Orb3D from "@/components/Orb3D";
import TagSphere from "@/components/TagSphere";
import ContactBlock from "@/components/ContactBlock";
import JsonLd from "@/components/JsonLd";
import { homeGraph } from "@/lib/schema";
import { site, stackCount } from "@/data/site";

export const metadata: Metadata = {
  title: { absolute: "Devidas Arse | Full Stack Developer & Video Editor, Bhopal" },
  description: "Devidas Arse is a full stack developer (MERN, Next.js, Socket.io, Supabase) and video editor in Bhopal, India. See projects, certificates and contact details.",
  alternates: { canonical: "/" },
  openGraph: { title: "Devidas Arse — Full Stack Developer & Video Editor", description: "MERN and Next.js projects, certificates and contact details of Devidas Arse, Bhopal.", url: "/" },
};

const nav = [
  { href: "#about", label: "About" }, { href: "#projects", label: "Work" },
  { href: "#skills", label: "Skills" }, { href: "#certificates", label: "Certificates" }, { href: "#contact", label: "Contact" },
];

const chips: [string, string, number][] = [["MERN", "p1", 46], ["Next.js", "p2", -34], ["Socket.IO", "p3", 62], ["GSAP", "p4", -52], ["Premiere Pro", "p5", -28]];

const faqs: [string, string][] = [
  ["Who is Devidas Arse?", "Devidas Arse is a full stack developer and video editor from Bhopal, India, with a B.Tech in Computer Science Engineering (AI & ML)."],
  ["What does Devidas build?", "MERN and Next.js applications, real-time features with Socket.IO, REST APIs and animated interfaces, plus reels and long-form video edits."],
  ["Where is Devidas based?", "Bhopal, Madhya Pradesh, India. He is open to remote and on-site work."],
  ["What is his education?", "B.Tech in Computer Science Engineering (AI & ML) at Technocrats Institute of Technology, Bhopal, 2022–2026, CGPA 7.66."],
  ["Is Devidas available for hire?", `He is open to ${site.openTo.toLowerCase()} roles. Use the contact form or email ${site.email}.`],
];

const story = [
  ["01", "Build", "MERN and Next.js products with Socket.IO real-time features, REST APIs and Supabase, from database design to polished, animated interfaces."],
  ["02", "Cut", "Video editing in Premiere Pro, Filmora and CapCut: reels, YouTube long-form and promos paced for retention."],
  ["03", "Learn", "B.Tech CSE (AI & ML), CGPA 7.66, with strong DSA and OOP foundations, national-level hackathons and certifications from Sheryians, ServiceNow and Microsoft Learn."],
];

export default function Home() {
  const all = Object.values(site.stack).flat();
  return (
    <div id="top" className="page mode-dev">
      <JsonLd data={homeGraph()} />
      <Header mode="dev" links={nav} />
      <Reveal>
        <main>
          <Parallax className="hero" >
            <div className="hero-lines" aria-hidden="true" />
            <div className="spot" data-follow aria-hidden="true" />
            <Orb3D shape="sphere" className="hero-orb" trigger=".hero" />
            <p className="corner tl mono" data-reveal><b className="dot">●</b> FULL STACK. EDITOR. BUILDER.</p>
            <p className="corner tr mono" data-reveal>BASED IN INDIA · BHOPAL</p>
            <div className="corner ml mono" data-reveal><p className="dot">01 / PRESENCE</p><p className="plus dot">+</p><ul><li>DEVELOPMENT</li><li>VIDEO EDITING</li><li>AI &amp; AUTOMATION</li></ul></div>
            <div className="stage">
              <div className="portrait-wrap" data-depth="-14" data-tilt>
                <div className="portrait">
                  <Halftone src="/images/portrait.webp" label="Portrait of Devidas Arse" trigger=".hero" />
                  <noscript><Image src="/images/portrait.webp" alt="Portrait of Devidas Arse" fill priority sizes="(min-width:768px) 520px, 80vw" className="object-cover" style={{ objectPosition: "50% 20%" }} /></noscript>
                </div>
                <ul className="chips" data-reveal aria-hidden="true">
                  {chips.map(([t, pos, d]) => <li key={t} className={`chip-f ${pos}`} data-depth={d}><span className="glass mono"><i />{t}</span></li>)}
                </ul>
                <svg className="badge" viewBox="0 0 120 120" aria-hidden="true">
                  <defs><path id="hb" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
                  <text className="mono" fontSize="10" letterSpacing="2.6" fill="currentColor"><textPath href="#hb">OPEN TO WORK • INTERNSHIP •</textPath></text>
                </svg>
              </div>
              <SplitText as="h1" className="name" italic={[1]}>Devidas Arse</SplitText>
              <p className="lede" data-reveal>MERN &amp; Next.js developer building real-time, full-stack products with animated interfaces, and editing video on the side.</p>
              <div className="cta-row" data-reveal>
                <Magnetic><Btn href="#projects" variant="main" arrow="dn" cursor="Explore">Explore my work</Btn></Magnetic>
                {site.resumeUrl && <Btn href={site.resumeUrl} variant="ghost" arrow="dn" download external={false}>Resume</Btn>}
                <Btn href="#contact" variant="link" arrow="ur">Start a conversation</Btn>
              </div>
            </div>
            <p className="corner bl mono">SCROLL TO DISCOVER ↓</p>
            <p className="corner bc mono">B.TECH CSE (AI &amp; ML) · 2022–2026</p>
            <p className="corner br mono">OPEN TO INTERNSHIP · FULL-TIME · REMOTE</p>
          </Parallax>

          <section aria-label="At a glance" className="strip-wrap">
            <div className="wrap">
              <Stats className="strip" items={[
                { label: "Projects shipped", value: site.projects.length, suffix: "+" },
                { label: "Certificates & hackathons", value: site.certificates.length, suffix: "" },
                { label: "CGPA · B.Tech CSE (AI & ML)", value: 7.66, decimals: 2 },
                { label: "Technologies in the toolkit", value: stackCount, suffix: "+" },
              ]} />
            </div>
          </section>

          <Marquee items={all.slice(0, 24)} />

          <section id="about" className="sec">
            <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.1fr]">
              <div>
                <p className="eyebrow mono" data-reveal>About</p>
                <SplitText className="h2 mt-4" italic={[2]}>One person, two worlds.</SplitText>
                <p className="muted mt-6 text-lg" data-reveal>{site.about}</p>
                <div className="mt-10 grid gap-6" data-reveal>
                  {site.education.map((e) => (
                    <div key={e.title} className="edu">
                      <p className="mono muted">{e.years}</p>
                      <p className="serif">{e.title}</p>
                      <p className="muted text-sm">{e.place} · {e.note}</p>
                    </div>
                  ))}
                  <p className="mono muted text-xs">LANGUAGES: {site.languages.join(" · ").toUpperCase()} &nbsp;|&nbsp; OPEN TO: {site.openTo.toUpperCase()}</p>
                </div>
              </div>
              <div className="grid gap-4">
                {story.map(([n, t, d]) => (
                  <Tilt key={n} data-reveal max={3}>
                    <article className="card story"><span className="mono num-lg">{n}</span><div><h3 className="serif">{t}</h3><p className="muted mt-2">{d}</p></div></article>
                  </Tilt>
                ))}
              </div>
            </div>
          </section>


          <section className="sec">
            <div className="wrap faq">
              <p className="eyebrow mono" data-reveal>FAQ</p>
              <SplitText as="h2" className="h2 mt-4" italic={[0]}>Quick answers</SplitText>
              <div className="mt-10" data-reveal>
                {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p className="muted">{a}</p></details>)}
              </div>
            </div>
          </section>

          <section id="projects" className="sec">
            <div className="wrap">
              <p className="eyebrow mono" data-reveal>Selected work</p>
              <SplitText className="h2 mt-4" italic={[1]}>Things I’ve built</SplitText>
              <div className="mt-12 grid gap-6 md:grid-cols-2">
                {site.projects.map((p, i, arr) => {
                  const wide = i === 0 || (i === arr.length - 1 && arr.length % 2 === 0);
                  const body = (
                    <>
                      <div className={`zoom relative ${wide ? "aspect-[2/1] md:aspect-[4/1]" : "aspect-[2/1]"} bg-[var(--line)]`}>
                        {p.image
                          ? <Image src={p.image} alt={`${p.title} screenshot`} fill sizes="(min-width:768px) 560px, 100vw" className="object-cover object-top" />
                          : <div className="cover" aria-hidden="true"><span className="serif">{p.title}</span><i /><i /><i /></div>}
                        <span className="mono num">0{i + 1}</span>
                      </div>
                      <div className="p-6">
                        <h3 className="serif text-3xl"><span className="u">{p.title}</span></h3>
                        <p className="muted mt-2">{p.blurb}</p>
                        {p.stack.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{p.stack.map((s) => <span key={s} className="chip mono">{s}</span>)}</div>}
                        <p className="eyebrow mono mt-5">{p.href ? "View live ↗" : "Case study soon"}</p>
                      </div>
                    </>
                  );
                  return (
                    <Tilt key={p.slug} data-reveal className={wide ? "md:col-span-2" : ""}>
                      {p.href
                        ? <a href={p.href} target="_blank" rel="noopener noreferrer" className="card" data-cursor="View">{body}</a>
                        : <article className="card">{body}</article>}
                    </Tilt>
                  );
                })}
              </div>
            </div>
          </section>

          <section id="skills" className="sec">
            <div className="wrap">
              <p className="eyebrow mono" data-reveal>Skills</p>
              <SplitText className="h2 mt-4" italic={[3]}>The stack I work with</SplitText>
              <div className="skills-3d mt-12">
                <div className="mern" data-reveal>
                  {site.highlights.map(([k, v]) => <div key={v} className="mern-c lg-card"><span className="serif">{k}</span><p className="mono">{v}</p></div>)}
                </div>
                <div data-reveal><TagSphere items={[...new Set([...site.highlights.map(([, v]) => v), ...all])].slice(0, 26)} /></div>
              </div>
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {Object.entries(site.stack).map(([group, items], i) => (
                  <Tilt key={group} data-reveal max={3}>
                    <div className="card p-6">
                      <div className="flex items-baseline justify-between"><h3 className="serif text-2xl">{group}</h3><span className="mono muted text-xs">{String(i + 1).padStart(2, "0")} · {items.length}</span></div>
                      <div className="mt-5 flex flex-wrap gap-2">{items.map((s) => <span key={s} className="chip lift">{s}</span>)}</div>
                    </div>
                  </Tilt>
                ))}
              </div>
            </div>
          </section>

          <section id="certificates" className="sec">
            <div className="wrap">
              <p className="eyebrow mono" data-reveal>Certificates</p>
              <SplitText className="h2 mt-4" italic={[1]}>Earned, not claimed</SplitText>
              {site.certificates.filter((c) => c.featured).map((c) => (
                <Tilt key={c.id} data-reveal max={2} className="mt-12">
                  <article className="card cert-feat">
                    <a href={c.image} target="_blank" rel="noopener noreferrer" className="cert-img zoom" data-cursor="Open" aria-label={`Open full certificate: ${c.title}`}>
                      <Image src={c.image} alt={`Certificate: ${c.title}`} fill sizes="(min-width:1024px) 720px, 100vw" className="object-contain" />
                    </a>
                    <div className="cert-body">
                      <p className="eyebrow mono">Featured certificate</p>
                      <h3 className="serif">{c.title}</h3>
                      <p className="muted">{c.issuer} · {c.date}</p>
                      {c.blurb && <p className="mt-4">{c.blurb}</p>}
                      <p className="mono muted mt-4 text-xs">CERT ID {c.credentialId}</p>
                      <div className="mt-6"><Btn href={c.image} variant="ghost" arrow="ur" cursor="Open">View full certificate</Btn></div>
                    </div>
                  </article>
                </Tilt>
              ))}
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {site.certificates.filter((c) => !c.featured).map((c) => (
                  <Tilt key={c.id} data-reveal max={4}>
                    <article className="card zoom">
                      <div className="relative aspect-[4/3] bg-white">
                        <Image src={c.image} alt={`Certificate: ${c.title}`} fill sizes="(min-width:1024px) 380px, (min-width:768px) 50vw, 100vw" className="object-contain" />
                      </div>
                      <div className="p-5">
                        <h3 className="font-semibold">{c.title}</h3>
                        <p className="muted mt-1 text-sm">{c.issuer}{c.date ? ` · ${c.date}` : ""}</p>
                        {c.credentialId && <p className="mono muted mt-2 text-xs">ID {c.credentialId}</p>}
                        {c.verifyUrl && <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="eyebrow mono mt-3 inline-block">Verify ↗</a>}
                      </div>
                    </article>
                  </Tilt>
                ))}
              </div>
            </div>
          </section>

          <ContactBlock topic="dev" title="Let’s build something extraordinary." />
        </main>
      </Reveal>
    </div>
  );
}
