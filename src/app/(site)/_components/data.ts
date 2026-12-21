/* Every address, menu and fact in concept 3 "Ember", in one place.
   Plain data: importable from server and client components alike. */

export const BASE = "/proto/ember";

export const href = {
  home: BASE,
  lineup: `${BASE}#lineup`,
  growsearch: `${BASE}/growsearch`,
  demo: `${BASE}/growsearch#demo`,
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

export type Tool = { key: "search" | "assistant" | "analytics" | "voice"; name: string; status: "Live" | "Soon"; line: string; href: string };

/** The lineup, in shelf order. Only Growsearch is live (round2.md §0.2). */
export const TOOLS: Tool[] = [
  { key: "search", name: "Growsearch", status: "Live", line: "Search that reads the sentence.", href: href.growsearch },
  // Growsearch already answers and measures inside the bar; these two are the store-wide tools beyond it.
  { key: "assistant", name: "Assistant", status: "Soon", line: "A shop assistant, store-wide.", href: href.lineup },
  { key: "analytics", name: "Analytics", status: "Soon", line: "The whole store, measured.", href: href.lineup },
  { key: "voice", name: "Voice", status: "Soon", line: "Say it, don't type it.", href: href.lineup },
];

/** Later still: ghosted at the tail of the lineup, never sold. */
export const LATER = ["Mobile", "Video", "CRM"];

/** What is printed along the ribbon, in order. */
export const RIBBON_WORDS = ["GROWSEARCH", "LIVE", "ASSISTANT", "SOON", "ANALYTICS", "SOON", "VOICE", "SOON"];

export const NAV_ITEMS = [
  { label: "Home", href: href.home },
  { label: "Growsearch", href: href.growsearch },
  { label: "Pricing", href: href.pricing },
  { label: "About", href: href.about },
] as const;

export type Plan = { name: string; monthly: number; yearly: number; save: number; searches: string; fit: string; featured?: boolean };

/* The live site's plans (src/components/site/PricingPlans.tsx), unchanged. */
export const PLANS: Plan[] = [
  { name: "Beacon", monthly: 49, yearly: 499, save: 15, searches: "1,000 searches / mo", fit: "A store finding its feet." },
  { name: "Compass", monthly: 99, yearly: 1099, save: 7, searches: "3,000 searches / mo", fit: "Where most stores land.", featured: true },
  { name: "Atlas", monthly: 199, yearly: 2199, save: 8, searches: "5,000 searches / mo", fit: "Big catalogues, busy bars." },
];

export const INCLUDED = [
  "Sentence search and typo fixes",
  "Never-a-dead-end recovery",
  "Assistant and follow-ups in the bar",
  "Add to cart from results",
  "Analytics and zero-result list",
  "Matches your theme on install",
];

export type Faq = { q: string; a: string };

/* Shortened from src/lib/faqs.ts; nothing new is claimed. */
export const GROWSEARCH_FAQ: Faq[] = [
  {
    q: "Does it replace my Shopify search bar?",
    a: "Yes. Same box, now on Growsearch. Theme and checkout stay put.",
  },
  {
    q: "What if I don't stock it?",
    a: "Typos fixed, the nearest shelf offered, zero-result terms logged.",
  },
  {
    q: "Setup time?",
    a: "Minutes. Install it; it matches your theme.",
  },
];

export const PRICING_FAQ: Faq[] = [
  {
    q: "Is there really a free trial?",
    a: "On Shopify, yes: 7 days on Compass and 14 days on Atlas. Beacon has none. Install it, point it at your catalogue and watch what your shoppers search for before deciding.",
  },
  {
    q: "What counts as a search?",
    a: "One shopper query. Follow-ups in the same conversation, like “only under $20”, belong to that session and are not new searches.",
  },
  {
    q: "What if I go over my plan?",
    a: "Search keeps working; we never switch a storefront off mid-month. We flag the trend and suggest the tier that fits.",
  },
];

/* YouTube and Reddit are "#" placeholders until the accounts' links are in.
   The live footer's X icon is still a "#" placeholder, so it is left out here. */
export const SOCIALS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/company/growmerce-ai/" },
  { name: "Instagram", href: "https://www.instagram.com/growmerce.ai/" },
  { name: "YouTube", href: "#" },
  { name: "Reddit", href: "#" },
] as const;
