/* Every address in prototype B, in one place. */
export const BASE = "/proto/instrument";

export const href = {
  home: BASE,
  growsearch: `${BASE}/growsearch`,
  features: `${BASE}/growsearch#features`,
  analytics: `${BASE}/growsearch#analytics`,
  pricing: `${BASE}/pricing`,
  compare: `${BASE}/compare`,
  fit: `${BASE}/fit`,
  try: `${BASE}/try`,
  contact: `${BASE}/contact`,
  about: `${BASE}/about`,
  // The live site's own pages; the prototype does not restyle these.
  blog: "/blog",
  help: "/help",
  affiliates: "/affiliates",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export type NavItem = { label: string; href?: string; note?: string; demo?: boolean };

export const GROWSEARCH_MENU: NavItem[] = [
  { label: "Overview", href: href.growsearch, note: "What it does to a search, end to end" },
  { label: "Features", href: href.features, note: "Ten things shoppers feel and you see" },
  { label: "Analytics", href: href.analytics, note: "The ledger: every search, on the record" },
  { label: "Demo store", demo: true, note: "A live Shopify store running Growsearch" },
];

export const RESOURCES_MENU: NavItem[] = [
  { label: "Is it a fit?", href: href.fit, note: "Check before you install" },
  { label: "Blog", href: href.blog, note: "Where store search loses sales" },
  { label: "Help centre", href: href.help, note: "Every question, answered once" },
  { label: "About", href: href.about, note: "One product, on purpose" },
  { label: "Contact", href: href.contact, note: "Talk to the person who built it" },
];
