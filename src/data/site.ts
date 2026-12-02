export type Project = { slug: string; title: string; blurb: string; stack: string[]; image?: string; href?: string };
export type Certificate = { blurb?: string; featured?: boolean; id: string; title: string; issuer: string; date?: string; image: string; credentialId?: string; verifyUrl?: string };
/** Give a video either `src` (file in /public/videos) or `drive` (paste the Google Drive share link or file ID; file must be shared "Anyone with the link"). */
export type Video = { id: string; title: string; platform: string; ratio: "16:9" | "9:16"; tag: string; length?: string; src?: string; drive?: string; poster?: string };

export const site = {
  name: "Devidas Arse",
  url: "https://devidasarse.com",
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
    { id: "codechef", title: "Learn C++ — Certificate of Completion", issuer: "CodeChef", date: "26 May 2023", image: "/images/certs/codechef.webp", credentialId: "c334f60", verifyUrl: "https://www.codechef.com/certificates/verify" },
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
      { id: "f1", title: "Long-form edit 01", platform: "16:9", ratio: "16:9", tag: "Edit", drive: "https://drive.google.com/file/d/1VV0u4kxj_pW0CLM0_It_2gamvq4dx10y/view?usp=drivesdk" },
      { id: "f2", title: "Long-form edit 02", platform: "16:9", ratio: "16:9", tag: "Edit", drive: "https://drive.google.com/file/d/1hqIHWXRjU_lUD_O1WeJZTQUBuKVWi0ZG/view?usp=drivesdk" },
      { id: "f3", title: "Long-form edit 03", platform: "16:9", ratio: "16:9", tag: "Edit", drive: "https://drive.google.com/file/d/1c01OxKsBiEfdd9HBmbnc-3mcGEbpdmWA/view?usp=drivesdk" },
      { id: "f4", title: "Long-form edit 04", platform: "16:9", ratio: "16:9", tag: "Edit", drive: "https://drive.google.com/file/d/1S90Z6YvW13Mei9hUit6PSxuG8RYDblNz/view?usp=drivesdk" },
    ] as Video[],
    reels: [
      { id: "r1", title: "Reel 01", platform: "9:16", ratio: "9:16", tag: "Reel", drive: "https://drive.google.com/file/d/1WHe-nXGxdvj4otcUkkNUZnlG8paOS8OG/view?usp=drivesdk" },
      { id: "r2", title: "Reel 02", platform: "9:16", ratio: "9:16", tag: "Reel", drive: "https://drive.google.com/file/d/1q4t41iPA7Ko71-H75eZ3sfvzcrKoFu2C/view?usp=drivesdk" },
      { id: "r3", title: "Reel 03", platform: "9:16", ratio: "9:16", tag: "Reel", drive: "https://drive.google.com/file/d/1Pd9180JuU8r8LT6FX4kqzWMHaCC3omSw/view?usp=drivesdk" },
      { id: "r4", title: "Reel 04", platform: "9:16", ratio: "9:16", tag: "Reel", drive: "https://drive.google.com/file/d/1DxPnnE4cGhnMZX5UYj-lqjvp4usNfxwd/view?usp=drivesdk" },
    ] as Video[],
  },
};
export const stackCount = Object.values(site.stack).flat().length;
