import WaterButtons from "@/components/WaterButtons";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import Loader from "@/components/Loader";
import Curtain from "@/components/Curtain";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollProgress from "@/components/ScrollProgress";
import MotionToggle from "@/components/MotionToggle";
import Extras from "@/components/Extras";
import { site } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Devidas Arse — Full Stack Developer & Video Editor", template: "%s — Devidas Arse" },
  description: "Portfolio of Devidas Arse, a full stack developer and video editor based in Bhopal, India.",
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  openGraph: { type: "website", siteName: site.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0A0A0B", colorScheme: "dark", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Applies the visitor's saved Motion choice before anything animates (no flash, no race with effects). */}
        <script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.motion=localStorage.getItem('da-motion')==='off'?'off':'on'}catch(e){}" }} />
      </head>
      <body suppressHydrationWarning>
        <noscript><style>{".loader,.curtain{display:none!important}"}</style></noscript>
        <Loader />
        <Curtain />
        <SmoothScroll />
        <ScrollProgress />
        {children}
        <MotionToggle />
        <Extras />
        <WaterButtons />
      </body>
    </html>
  );
}
