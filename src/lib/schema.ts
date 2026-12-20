import { site } from "@/data/site";

/** JSON-LD helpers. Only facts that are also visible on the page are included. */
const personId = `${site.url}/#person`;
const abs = (path: string) => `${site.url}${path}`;

export const person = {
  "@type": "Person",
  "@id": personId,
  name: site.name,
  url: site.url,
  image: abs("/images/portrait.webp"),
  jobTitle: "Full Stack Developer and Video Editor",
  description: site.about,
  email: `mailto:${site.email}`,
  knowsAbout: ["Full-stack web development", "MERN stack", "Next.js", "Socket.IO", "Video editing"],
  knowsLanguage: site.languages,
  sameAs: site.socials.map((s) => s.href),
  alumniOf: { "@type": "CollegeOrUniversity", name: "Technocrats Institute of Technology" },
  address: { "@type": "PostalAddress", addressLocality: "Bhopal", addressRegion: "Madhya Pradesh", addressCountry: "IN" },
};

const website = { "@type": "WebSite", "@id": `${site.url}/#website`, url: site.url, name: `${site.name} — Portfolio`, inLanguage: "en", publisher: { "@id": personId } };

const crumbs = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});

export function homeGraph() {
  const projects = site.projects.map((p) => ({ "@type": "CreativeWork", name: p.title, description: p.blurb, ...(p.href ? { url: p.href } : {}), creator: { "@id": personId } }));
  return {
    "@context": "https://schema.org",
    "@graph": [
      person, website,
      { "@type": "ProfilePage", "@id": `${site.url}/#profile`, url: site.url, name: `${site.name} — Full Stack Developer & Video Editor`, mainEntity: { "@id": personId }, isPartOf: { "@id": `${site.url}/#website` } },
      crumbs([["Home", "/"]]),
      { "@type": "ItemList", name: "Selected projects", itemListElement: projects.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })) },
    ],
  };
}

export function editGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfilePage", "@id": `${site.url}/edit#profile`, url: abs("/edit"), name: `${site.name} — Video Editor`, mainEntity: { "@id": personId }, isPartOf: { "@id": `${site.url}/#website` } },
      crumbs([["Home", "/"], ["Video editing", "/edit"]]),
    ],
  };
}

/** Escapes "<" so the JSON can never close the script tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
