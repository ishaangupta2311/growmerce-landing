/* Every address in the Prism prototype, in one place. */
export const BASE = "/proto/prism";

export const href = {
  home: BASE,
  growsearch: `${BASE}/growsearch`,
  analytics: `${BASE}/growsearch#analytics`,
  pricing: `${BASE}/pricing`,
  about: `${BASE}/about`,
  contact: `${BASE}/about#contact`,
  lineup: `${BASE}#lineup`,
  // The live site's own pages; the prototype does not restyle these.
  try: "/try",
  blog: "/blog",
  help: "/help",
  affiliates: "/affiliates",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export type ToolItem = {
  /** The short name, for places that list the lineup by name. */
  label: string;
  /** The full name, so a "soon" tool never reads as Growsearch's own assistant or analytics. */
  full: string;
  /** One line on what it is. */
  desc: string;
  status: "live" | "soon";
  href: string;
};

/** The Tools menu: one live tool, three on the bench (store-wide, beyond the search bar). */
export const TOOLS_MENU: ToolItem[] = [
  { label: "Growsearch", full: "Growsearch", desc: "AI search bar for Shopify", status: "live", href: href.growsearch },
  { label: "Assistant", full: "Store-wide assistant", desc: "A shopping assistant beyond the search bar", status: "soon", href: href.lineup },
  { label: "Analytics", full: "Store-wide analytics", desc: "Merchant analytics beyond search", status: "soon", href: href.lineup },
  { label: "Voice", full: "Voice shopping", desc: "Shop by speaking", status: "soon", href: href.lineup },
];

export const SOCIAL = [
  { name: "LinkedIn", href: "https://www.linkedin.com/company/growmerce-ai/" },
  { name: "Instagram", href: "https://www.instagram.com/growmerce.ai/" },
  { name: "X", href: "https://x.com/growmerce" },
] as const;
