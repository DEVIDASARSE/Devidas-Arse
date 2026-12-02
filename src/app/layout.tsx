import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import Loader from "@/components/Loader";
import Curtain from "@/components/Curtain";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import ScrollProgress from "@/components/ScrollProgress";
import ChatWidget from "@/components/ChatWidget";
import ClickSpark from "@/components/ClickSpark";
import MotionToggle from "@/components/MotionToggle";
import { site } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Devidas Arse — Full Stack Developer & Video Editor", template: "%s — Devidas Arse" },
  description: "Portfolio of Devidas Arse, a full stack developer and video editor based in Bhopal, India.",
  openGraph: { type: "website", siteName: site.name, images: [{ url: "/images/portrait.webp", width: 1000, height: 750, alt: "Devidas Arse" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0A0A0B", colorScheme: "dark" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  image: `${site.url}/images/portrait.webp`,
  jobTitle: "Full Stack Developer and Video Editor",
  sameAs: site.socials.map((s) => s.href),
  alumniOf: { "@type": "CollegeOrUniversity", name: "Technocrats Institute of Technology" },
  address: { "@type": "PostalAddress", addressLocality: "Bhopal", addressRegion: "Madhya Pradesh", addressCountry: "IN" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript><style>{".loader,.curtain{display:none!important}"}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
        <Loader />
        <Curtain />
        <SmoothScroll />
        <ScrollProgress />
        <Cursor />
        {children}
        <ChatWidget />
        <MotionToggle />
        <ClickSpark />
      </body>
    </html>
  );
}
