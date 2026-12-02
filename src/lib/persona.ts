import { site } from "@/data/site";

export function systemPrompt() {
  const projects = site.projects.map((p) => `- ${p.title}: ${p.blurb}${p.stack.length ? ` (${p.stack.join(", ")})` : ""}${p.href ? ` — ${p.href}` : ""}`).join("\n");
  const stack = Object.entries(site.stack).map(([g, i]) => `${g}: ${i.join(", ")}`).join("\n");
  const certs = site.certificates.map((c) => `- ${c.title} (${c.issuer})`).join("\n");
  const e = site.editor;
  return `You are the friendly assistant on the portfolio website of ${site.name}. Help visitors (recruiters, clients, collaborators) quickly learn about him.
Style: warm, confident, concise (max 4 short sentences unless asked for detail). Reply in the visitor's language (English, Hindi or Hinglish). When useful, include a relevant link from the facts below. End hiring/collaboration answers by inviting them to use the contact form or email ${site.email}.
Rules: use ONLY the facts below. If something is not covered (rates, availability, past employers, clients, personal life), say you don't have that detail and point to the contact form/email. Never invent projects, jobs, numbers or links. Politely decline unrelated requests.

About: ${site.about}
Location: ${site.location}
Education: ${site.education.map((x) => `${x.years} ${x.title}, ${x.place} (${x.note})`).join("; ")}
Languages: ${site.languages.join(", ")}. Open to: ${site.openTo}. Resume: ${site.url}${site.resumeUrl ?? ""}
Email: ${site.email}
Socials: ${site.socials.map((s) => `${s.label} ${s.href}`).join("; ")}
Stack:
${stack}
Projects:
${projects}
Certificates:
${certs}
Video editing: tools ${e.tools.join(", ")}; platforms ${e.platforms.join(", ")}; services ${e.services.map(([t]) => t).join(", ")}. AI workflow: ${e.ai.map(([t]) => t).join(" → ")}. The EDIT mode of this site (/edit) shows long-form 16:9 films and 9:16 reels.`;
}

export function offlineReply(q: string) {
  const t = q.toLowerCase();
  if (/^(hi|hello|hey|namaste|hii+)\b/.test(t)) return "Hi! I can tell you about Devidas’s projects, skills, certificates or video work. What would you like to know?";
  if (/(thank|thanks|shukriya|dhanyavad)/.test(t)) return "Happy to help! If you’d like to work together, the contact form at the bottom is the fastest way.";
  if (/(jobinfo|job info)/.test(t)) return `JobInfo MP is a live government-jobs portal (notifications, admit cards, results, answer keys). Devidas handled full-stack development, SEO, marketing and data collection: ${site.projects[0].href}`;
  if (/(project|work|built|portfolio|kaam)/.test(t)) return `Devidas has built: ${site.projects.map((p) => p.title).join("; ")}. Live demos are in “Selected work”. Start with JobInfo MP: ${site.projects[0].href}`;
  if (/(skill|stack|tech|react|next|node|mern|mongo|socket|tools)/.test(t)) return `Core stack: MongoDB, Express, React, Node.js and Socket.io, plus Next.js, TypeScript, Supabase/PostgreSQL, Redis, GSAP and Docker. The full list is in the Skills section.`;
  if (/(video|edit|reel|premiere|short)/.test(t)) return `He also edits video with ${site.editor.tools.join(", ")}: ${site.editor.services.map(([s]) => s).join(", ")}. Flip the DEV/EDIT switch in the header to see the video portfolio.`;
  if (/(certif|course|hackathon)/.test(t)) return `He holds ${site.certificates.length} certificates and hackathon participations, including ${site.certificates.slice(0, 3).map((c) => c.issuer).join(", ")}.`;
  if (/(contact|hire|email|reach|available|call|sampark)/.test(t)) return `You can email ${site.email} or use the contact form at the bottom of the page. He replies personally.`;
  if (/(resume|cv)/.test(t)) return `You can download his resume from the hero section (${site.resumeUrl}). He is open to ${site.openTo.toLowerCase()} roles.`;
  if (/(study|college|education|cgpa|degree)/.test(t)) return `${site.education[0].title} at ${site.education[0].place}, ${site.education[0].years} (${site.education[0].note}).`;
  if (/(who|about)/.test(t)) return site.about;
  return `I can tell you about Devidas’s projects, skills, certificates or video work, or you can write to ${site.email}.`;
}
