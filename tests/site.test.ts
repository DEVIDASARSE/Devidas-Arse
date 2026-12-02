import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { site } from "../src/data/site";
import { driveId, drivePreview } from "../src/lib/drive";
import { validateContact } from "../src/lib/validate";
import { offlineReply, systemPrompt } from "../src/lib/persona";

const pub = (p: string) => existsSync(join(process.cwd(), "public", p));

describe("site content", () => {
  it("every referenced image exists", () => {
    const images = [...site.projects.map((p) => p.image), ...site.certificates.map((c) => c.image), "/images/portrait.webp"].filter(Boolean) as string[];
    for (const i of images) expect(pub(i), i).toBe(true);
  });
  it("project slugs and certificate ids are unique", () => {
    expect(new Set(site.projects.map((p) => p.slug)).size).toBe(site.projects.length);
    expect(new Set(site.certificates.map((c) => c.id)).size).toBe(site.certificates.length);
  });
  it("external links are https", () => {
    const links = [...site.socials.map((s) => s.href), ...site.projects.map((p) => p.href), ...site.certificates.map((c) => c.verifyUrl)].filter(Boolean) as string[];
    for (const l of links) expect(l.startsWith("https://"), l).toBe(true);
  });
  it("resume and reel point at real files when set", () => {
    for (const f of [site.resumeUrl, site.reelUrl]) if (f) expect(pub(f), f).toBe(true);
  });
});

describe("contact validation", () => {
  const ok = { name: "Asha", email: "asha@example.com", budget: "Not sure yet", message: "I need a portfolio site.", topic: "dev" };
  it("accepts a valid enquiry", () => expect(validateContact(ok).ok).toBe(true));
  it("rejects bad email, empty name, unknown budget and short message", () => {
    const r = validateContact({ name: "", email: "nope", budget: "free", message: "hi" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["budget", "email", "message", "name"]);
  });
  it("trims and caps input", () => {
    const r = validateContact({ ...ok, name: "  " + "a".repeat(200) });
    expect(r.ok && r.data.name.length).toBe(80);
  });
});

describe("AI assistant", () => {
  it("system prompt carries real site facts", () => { const p = systemPrompt(); expect(p).toContain(site.email); expect(p).toContain(site.projects[0].title); });
  it("offline fallback answers from site data", () => expect(offlineReply("what projects?")).toContain("JobInfo MP"));
});

describe("google drive helper", () => {
  it("extracts the file id from share links and bare ids", () => {
    expect(driveId("https://drive.google.com/file/d/1VV0u4kxj_pW0CLM0_It_2gamvq4dx10y/view?usp=drivesdk")).toBe("1VV0u4kxj_pW0CLM0_It_2gamvq4dx10y");
    expect(driveId("https://drive.google.com/open?id=1hqIHWXRjU_lUD_O1WeJZTQUBuKVWi0ZG")).toBe("1hqIHWXRjU_lUD_O1WeJZTQUBuKVWi0ZG");
    expect(driveId("1c01OxKsBiEfdd9HBmbnc-3mcGEbpdmWA")).toBe("1c01OxKsBiEfdd9HBmbnc-3mcGEbpdmWA");
    expect(driveId("not a link")).toBeNull();
    expect(driveId(undefined)).toBeNull();
  });
  it("builds the embeddable preview url", () => expect(drivePreview("abc")).toBe("https://drive.google.com/file/d/abc/preview"));
  it("every configured video resolves to a drive id", () => {
    for (const v of [...site.editor.films, ...site.editor.reels]) expect(driveId(v.drive)).not.toBeNull();
  });
  it("has no duplicate drive videos", () => {
    const ids = [...site.editor.films, ...site.editor.reels].map((v) => driveId(v.drive));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
