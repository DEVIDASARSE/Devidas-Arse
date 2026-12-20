import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ path: "", priority: 1 }, { path: "/edit", priority: 0.8 }].map(({ path, priority }) => ({ url: `${site.url}${path}`, changeFrequency: "monthly", priority }));
}
