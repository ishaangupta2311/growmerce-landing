import type { MetadataRoute } from "next";
import { GROWSEARCH_HOME } from "@/lib/site-urls";

/**
 * Sitemap for search.growmerce.ai, which next.config.ts rewrites /sitemap.xml
 * to on that host. The subdomain has one page of its own (its old /features forwards to it); every other
 * address it answers is a main-site page shared with www, and is listed there.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: GROWSEARCH_HOME, changeFrequency: "monthly", priority: 1 },
  ];
}
