/* Every address in prototype A, in one place. */
export const BASE = "/proto/shopfront";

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
  /* Anchors on the home page. */
  demo: `${BASE}#demo`,
  merchant: `${BASE}#merchant`,
  // The live site's own pages; the prototype does not restyle these.
  blog: "/blog",
  help: "/help",
  affiliates: "/affiliates",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export type NavItem = { label: string; href?: string; note?: string; demo?: boolean };

export const GROWSEARCH_MENU: NavItem[] = [
  { label: "Overview", href: href.growsearch, note: "The search bar, explained" },
  { label: "Features", href: href.features, note: "What shoppers feel, what you see" },
  { label: "Analytics", href: href.analytics, note: "Which searches led to a cart add" },
  { label: "Demo store", demo: true, note: "A live Shopify store running it" },
];

export const RESOURCES_MENU: NavItem[] = [
  { label: "Blog", href: href.blog, note: "Where store search loses sales" },
  { label: "Help centre", href: href.help, note: "Every question, answered once" },
  { label: "Is it a fit?", href: href.fit, note: "Honest answer: not every store" },
  { label: "About", href: href.about, note: "One product, on purpose" },
];

export const FOOTER_COLUMNS: { title: string; items: NavItem[] }[] = [
  {
    title: "Product",
    items: [
      { label: "Growsearch", href: href.growsearch },
      { label: "Features", href: href.features },
      { label: "Pricing", href: href.pricing },
      { label: "Try on your store", href: href.try },
      { label: "Demo store", demo: true },
    ],
  },
  {
    title: "Compare",
    items: [
      { label: "vs Shopify search", href: `${href.compare}#native` },
      { label: "vs enterprise search", href: `${href.compare}#enterprise` },
      { label: "vs chatbots", href: `${href.compare}#chatbots` },
      { label: "vs recommendation apps", href: `${href.compare}#recs` },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "Blog", href: href.blog },
      { label: "Help centre", href: href.help },
      { label: "Is it a fit?", href: href.fit },
      { label: "Newsroom", href: href.blog },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About", href: href.about },
      { label: "Contact", href: href.contact },
      { label: "Affiliates", href: href.affiliates },
    ],
  },
  {
    title: "Legal",
    items: [
      { label: "Privacy", href: href.privacy },
      { label: "Terms", href: href.terms },
    ],
  },
];
