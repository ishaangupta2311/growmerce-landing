/* Every address in the Lantern prototype, in one place. */
export const BASE = "/proto/lantern";

export const href = {
  home: BASE,
  lineup: `${BASE}#lineup`,
  growsearch: `${BASE}/growsearch`,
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

export type ToolKey = "growsearch" | "assistant" | "analytics" | "voice";
export type Tool = { key: ToolKey; name: string; status: "live" | "soon"; line: string; href: string };

/* The lineup, in the order it orbits the bag. */
export const TOOLS: Tool[] = [
  { key: "growsearch", name: "Growsearch", status: "live", line: "Search that gets what shoppers mean.", href: href.growsearch },
  /* Growsearch already has an assistant and search analytics built in; these
     "soon" tools are the store-wide ones beyond the search bar. */
  { key: "assistant", name: "Assistant", status: "soon", line: "A shopping assistant for the whole store.", href: href.lineup },
  { key: "voice", name: "Voice", status: "soon", line: "Say it instead of typing it.", href: href.lineup },
  { key: "analytics", name: "Analytics", status: "soon", line: "Merchant analytics beyond search.", href: href.lineup },
];

export const SOCIAL = {
  linkedin: "https://www.linkedin.com/company/growmerce-ai/",
  instagram: "https://www.instagram.com/growmerce.ai/",
  x: "https://x.com/growmerce",
} as const;
