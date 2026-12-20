export type Project = { slug: string; title: string; blurb: string; stack: string[]; image?: string; href?: string };
export type Certificate = { blurb?: string; featured?: boolean; id: string; title: string; issuer: string; date?: string; image: string; credentialId?: string; verifyUrl?: string };
/** Give a video either `src` (file in /public/videos) or `drive` (paste the Google Drive share link or file ID; file must be shared "Anyone with the link"). */
export type Ratio = "16:9" | "9:16" | "4:5" | "1:1";
export type Video = { id: string; title: string; platform: string; ratio: Ratio; tag: string; length?: string; src?: string; srcWebm?: string; drive?: string; youtube?: string; poster?: string; /** short muted loop played on hover, like a GIF */ preview?: string };

export const site = {
  name: "Devidas Arse",
  // Set NEXT_PUBLIC_SITE_URL to your real domain on Vercel (canonical URLs, sitemap and schema depend on it).
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, ""),
  email: "devidasarse25@gmail.com",
  location: "Bhopal, Madhya Pradesh, India",
  // Resume lives in /public/resume.pdf. Set reelUrl to a /public file path if you have a separate showreel.
  resumeUrl: "/resume.pdf" as string | null,
  reelUrl: null as string | null,
  about:
    "B.Tech Computer Science Engineering (AI & ML) graduate from Bhopal. I build full-stack MERN and Next.js applications, real-time systems with Socket.IO and REST APIs, add motion with GSAP, and edit video. Strong in Data Structures & Algorithms and OOP, and looking to build scalable, real-world products.",
  openTo: "Internship · Full-time · Remote / On-site",
  languages: ["English", "Hindi"],
  education: [
    { years: "2022 — 2026", title: "B.Tech, Computer Science Engineering (AI & ML)", place: "Technocrats Institute of Technology, Bhopal", note: "CGPA 7.66" },
    { years: "2022", title: "Higher Secondary (Class XII)", place: "Govt. Higher Secondary School, Dunawa", note: "62.2%" },
    { years: "2020", title: "Secondary (Class X)", place: "Govt. Higher Secondary School, Dunawa", note: "63.0%" },
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/DEVIDASARSE" },
    { label: "LinkedIn", href: "https://linkedin.com/in/Devidasarse" },
    { label: "Instagram", href: "https://instagram.com/arsedevidas" },
    { label: "YouTube", href: "https://youtube.com/@hostelse01" },
  ],
  // The headline stack. Keep only what you can confidently work with in an interview.
  highlights: [["M", "MongoDB"], ["E", "Express.js"], ["R", "React"], ["N", "Node.js"], ["⚡", "Socket.io"]] as [string, string][],
  stack: {
    Frontend: ["HTML5", "CSS3", "JavaScript (ES6+)", "TypeScript", "React.js", "Next.js", "Redux Toolkit", "TanStack Query", "Tailwind CSS", "SCSS", "Responsive design", "Accessibility (a11y)"],
    Animation: ["GSAP", "ScrollTrigger", "Lenis", "Framer Motion", "Locomotive Scroll", "Swiper.js", "Canvas"],
    Backend: ["Node.js", "Express.js", "REST APIs", "Socket.io", "WebSockets", "JWT auth", "OAuth", "bcryptjs", "Cookie sessions", "Rate limiting", "Zod validation"],
    "Core CS & ML": ["Data Structures & Algorithms", "OOP", "DBMS", "Operating Systems", "Agile", "Machine Learning fundamentals", "Data analysis", "Model evaluation"],
    "Data & AI": ["MongoDB", "Mongoose", "PostgreSQL", "Supabase", "Redis", "Firebase Cloud Messaging", "Pinecone", "Vector embeddings", "RAG", "Gemini API"],
    "DevOps & Tools": ["Git", "GitHub", "GitHub Actions", "Docker", "Vercel", "Netlify", "Postman", "Vitest", "Shopify Liquid", "SEO", "VS Code"],
  } as Record<string, string[]>,
  projects: [
    { slug: "jobinfo-mp", title: "JobInfo MP", blurb: "AI-powered government job listing portal for the Indian sarkari-naukri market: notifications, admit cards, results and answer keys. Next.js 14 on Supabase with Row-Level Security, Upstash Redis caching and Firebase push alerts. Full-stack development, SEO, marketing and data collection by Devidas; site managed by Deepak Meena.", stack: ["Next.js 14", "Supabase", "PostgreSQL", "RLS", "Upstash Redis", "Firebase Cloud Messaging", "SEO"], href: "https://jobinfomp.netlify.app/" },
    { slug: "devbot", title: "DevBot — AI Assistant", blurb: "AI chat assistant powered by Gemini, with registration and login.", stack: ["Gemini", "Authentication", "Vercel"], image: "/images/projects/devbot.webp", href: "https://devbot-ai-inky.vercel.app/" },
    { slug: "realtime-chat", title: "AI-Powered Real-Time Chat", blurb: "Full-stack chat on the MERN stack with Socket.IO bidirectional messaging, AI-assisted message features and a REST API handling authentication and real-time sync.", stack: ["MongoDB", "Express.js", "React", "Node.js", "Socket.IO", "REST API"] },
    { slug: "premium-ecommerce", title: "Premium eCommerce", blurb: "Chocolate-snack store front with search, cart and login.", stack: [], image: "/images/projects/feastables.webp", href: "https://premiumecommerce.vercel.app/" },
    { slug: "zudio-reimagine", title: "Zudio — ReImagine Round 1", blurb: "Fashion e-commerce redesign built for the ReImagine hackathon.", stack: ["HTML", "CSS", "JavaScript", "GSAP"], image: "/images/projects/fashion.webp", href: "https://error-404-reimagine-round1.vercel.app/" },
    { slug: "reimagine-round-2", title: "ReImagine Round 2 — Tesla-style landing", blurb: "Pixel-focused, fully responsive landing page with scroll-based GSAP animations, built for round 2 of the ReImagine hackathon.", stack: ["HTML", "CSS", "JavaScript", "GSAP"], image: "/images/projects/tesla.webp", href: "https://error-404-reimagine-round2.vercel.app/" },
  ] as Project[],
  certificates: [
    { id: "jobready", featured: true, title: "Job Ready Cohort — Certificate of Completion", issuer: "Sheryians Coding School", date: "22 Sep 2025", image: "/images/certs/jobready.webp", credentialId: "2715b706", blurb: "Covered Frontend Development, Data Structures & Algorithms, Backend Development and DevOps (CI/CD, Docker, Kubernetes), plus Aptitude & Reasoning, with multiple real projects." },
    { id: "sheryians", title: "ReImagine a Web Development Based National Level Hackathon — Participation", issuer: "Sheryians Coding School", date: "4–5 Sep 2024", image: "/images/certs/sheryians.webp" },
    { id: "servicenow", title: "Micro-Certification: Welcome to ServiceNow", issuer: "ServiceNow", date: "21 Apr 2025", image: "/images/certs/servicenow.webp" },
    { id: "sih", title: "SIH 2023 Internal Hackathon — Participation", issuer: "Technocrats Institute of Technology", date: "13–14 Sep 2023", image: "/images/certs/sih.webp" },
    { id: "azure", title: "Azure Data Fundamentals — Attendance and Completion", issuer: "Microsoft Learn Student Ambassadors event", image: "/images/certs/azure.webp" },
  ] as Certificate[],
  editor: {
    tools: ["Premiere Pro", "Filmora", "CapCut"],
    platforms: ["YouTube", "Instagram Reels", "YouTube Shorts", "Facebook Reels", "LinkedIn", "X"],
    services: [
      ["Reels & Shorts", "Fast, punchy vertical edits built for retention: hook in the first second, captions, beat-synced cuts."],
      ["YouTube long-form", "Story-led cuts with pacing, sound design and clean titles, thumbnails on request."],
      ["Promos & ads", "Tight brand videos that get to the point and look premium on every screen."],
      ["AI-generated content", "AI-assisted visuals and voice, edited into a finished video you can publish."],
    ] as [string, string][],
    ai: [
      ["Script", "Idea to tight script and shot list."],
      ["AI voice & visuals", "AI voiceover, B-roll and imagery where it saves time."],
      ["Human edit", "Pacing, cuts, sound and colour done by hand."],
      ["Polish", "Captions, motion titles, loudness and colour match."],
      ["Deliver", "Exports sized for each platform."],
    ] as [string, string][],
    process: ["Brief", "Rough cut", "Fine cut", "Colour & sound", "Export"],
    // Paste Google Drive share links (file must be "Anyone with the link"). Rename titles freely.
    films: [
      { id: "f1", title: "Cinematic Edit", platform: "16:9", ratio: "16:9", tag: "Edit", length: "00:33", drive: "https://drive.google.com/file/d/1VV0u4kxj_pW0CLM0_It_2gamvq4dx10y/view", src: "/videos/f1.mp4", preview: "/previews/f1.mp4", poster: "/previews/f1.jpg" },
      { id: "f2", title: "Promo Cut", platform: "16:9", ratio: "16:9", tag: "Edit", length: "00:19", drive: "https://drive.google.com/file/d/1hqIHWXRjU_lUD_O1WeJZTQUBuKVWi0ZG/view", src: "/videos/f2.mp4", preview: "/previews/f2.mp4", poster: "/previews/f2.jpg" },
      { id: "f3", title: "Story Edit", platform: "16:9", ratio: "16:9", tag: "Edit", length: "00:26", drive: "https://drive.google.com/file/d/1S90Z6YvW13Mei9hUit6PSxuG8RYDblNz/view", src: "/videos/f3.mp4", preview: "/previews/f3.mp4", poster: "/previews/f3.jpg" },
    ] as Video[],
    reels: [
      { id: "r1", title: "Bridal Story", platform: "9:16", ratio: "9:16", tag: "Wedding", length: "00:37", drive: "https://drive.google.com/file/d/1r4zZCvCvjJNwaaPkhd9mGK25hHA17Xj9/view", src: "/videos/r1.mp4", preview: "/previews/r1.mp4", poster: "/previews/r1.jpg" },
      { id: "r2", title: "Classroom Promo", platform: "9:16", ratio: "9:16", tag: "Promo", length: "00:48", drive: "https://drive.google.com/file/d/1oW9WiN9PcH6ckDCT6sxnl_AaduRKaaZh/view", src: "/videos/r2.mp4", preview: "/previews/r2.mp4", poster: "/previews/r2.jpg" },
      { id: "r3", title: "On-location Vlog", platform: "9:16", ratio: "9:16", tag: "Vlog", length: "00:30", drive: "https://drive.google.com/file/d/1z7h1xglLg96J13csQx2Y3LKWfNdFbIg6/view", src: "/videos/r3.mp4", preview: "/previews/r3.mp4", poster: "/previews/r3.jpg" },
      { id: "r4", title: "Brand Story", platform: "9:16", ratio: "9:16", tag: "Brand", length: "00:38", drive: "https://drive.google.com/file/d/1TWCilUqNVI3cw8Konkj822X_miRbqnW1/view", src: "/videos/r4.mp4", preview: "/previews/r4.mp4", poster: "/previews/r4.jpg" },
      { id: "r5", title: "Creator Reel", platform: "9:16", ratio: "9:16", tag: "Reel", length: "00:50", drive: "https://drive.google.com/file/d/1_WWlbiEoqqViqUcgiWmGFAP5iO9q0Csm/view", src: "/videos/r5.mp4", preview: "/previews/r5.mp4", poster: "/previews/r5.jpg" },
      { id: "r6", title: "Short Story", platform: "9:16", ratio: "9:16", tag: "Reel", length: "00:23", drive: "https://drive.google.com/file/d/1c01OxKsBiEfdd9HBmbnc-3mcGEbpdmWA/view", src: "/videos/r6.mp4", preview: "/previews/r6.mp4", poster: "/previews/r6.jpg" },
    ] as Video[],
  },
};
export const stackCount = Object.values(site.stack).flat().length;
