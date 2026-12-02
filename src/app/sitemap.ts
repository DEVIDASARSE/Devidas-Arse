import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/edit"].map((p) => ({ url: `${site.url}${p}` }));
}
