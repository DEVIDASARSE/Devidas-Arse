import { ImageResponse } from "next/og";

export const alt = "Devidas Arse — Full Stack Developer & Video Editor";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0A0A0B", color: "#F2EFE9", fontFamily: "serif" }}>
        <div style={{ fontSize: 26, letterSpacing: 8, color: "#C9A96E" }}>PORTFOLIO</div>
        <div style={{ fontSize: 132, lineHeight: 1, marginTop: 24 }}>Devidas Arse</div>
        <div style={{ fontSize: 38, marginTop: 28, color: "#B4B4BC" }}>Full Stack Developer (MERN, Next.js) &amp; Video Editor</div>
        <div style={{ fontSize: 26, marginTop: 40, color: "#C9A96E" }}>Bhopal, India</div>
      </div>
    ),
    size,
  );
}
