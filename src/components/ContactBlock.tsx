import { site } from "@/data/site";
import ContactForm from "./ContactForm";
import SplitText from "./SplitText";
import Magnetic from "./Magnetic";
import BigName from "./BigName";
import { CopyEmail, LocalTime } from "./FooterBits";

export default function ContactBlock({ topic, title }: { topic: "dev" | "video"; title: string }) {
  return (
    <section id="contact" className="sec">
      <div className="wrap">
        <p className="eyebrow mono" data-reveal>Contact</p>
        <SplitText as="h2" className="h1 mt-4">{title}</SplitText>
        <div className="mt-12 grid gap-16 lg:grid-cols-[.8fr_1.2fr]">
          <div data-reveal>
            <p className="muted max-w-sm text-lg">Have an idea, a role or a video to cut? Write to me — I read every message myself.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3"><Magnetic><CopyEmail email={site.email} /></Magnetic></div>
            <ul className="mt-10 grid gap-3">
              {site.socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer" className="u-link text-lg" data-cursor="Open">{s.label} ↗</a></li>)}
            </ul>
          </div>
          <div data-reveal><ContactForm topic={topic} email={site.email} /></div>
        </div>
        <footer className="foot muted text-sm">
          <p>© {new Date().getFullYear()} {site.name} · {site.location}</p>
          <LocalTime />
          <a href="#top" className="u-link">Back to top ↑</a>
        </footer>
        <BigName text="DEVIDAS ARSE" />
      </div>
    </section>
  );
}
