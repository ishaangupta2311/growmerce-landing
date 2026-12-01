/* Every address in the Daylight prototype, in one place. */
export const BASE = "/proto/daylight";

export const href = {
  home: BASE,
  lineup: `${BASE}#lineup`,
  growsearch: `${BASE}/growsearch`,
  analytics: `${BASE}/growsearch#analytics`,
  pricing: `${BASE}/pricing`,
  about: `${BASE}/about`,
  contact: `${BASE}/about#contact`,
  // The live site's own pages; the prototype does not restyle these.
  try: "/try",
  blog: "/blog",
  help: "/help",
  affiliates: "/affiliates",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export const SOCIAL = {
  linkedin: "https://www.linkedin.com/company/growmerce-ai/",
  instagram: "https://www.instagram.com/growmerce.ai/",
  x: "https://x.com/growmerce",
} as const;

export type Tool = { name: string; line: string; live?: boolean; href: string };

/** The studio's lineup: one tool live, three on the bench. */
export const TOOLS: Tool[] = [
  { name: "Growsearch", line: "Search that reads the sentence.", live: true, href: href.growsearch },
  { name: "Assistant", line: "Shopping help beyond the search bar.", href: href.lineup },
  { name: "Analytics", line: "Your whole store, measured.", href: href.lineup },
  { name: "Voice", line: "Say it, don't type it.", href: href.lineup },
];
