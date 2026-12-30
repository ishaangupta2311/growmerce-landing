/**
 * Growsearch's plans, as the live pricing page shows them. Plain data, so
 * a server page can read it as well as the client components that draw it
 * (a value exported from a "use client" module reaches a server component
 * only as a reference, not as the data).
 */

export type Plan = {
  name: string;
  monthly: number;
  yearly: number;
  savePct: number;
  searches: string;
  /** Days of free trial on Shopify, when the listing gives the plan one. WooCommerce has none. */
  trial?: number;
  featured?: boolean;
};

/* Names, prices, allowances and trials as they are on the App Store listing
   (checked 16 December 2026), where the Shopify buttons land: a card must not
   say something the listing doesn't. WooCommerce sells the same plans with the
   same allowances, through its own checkout. */
export const PLANS: Plan[] = [
  {
    name: "Beacon",
    monthly: 49,
    yearly: 499,
    savePct: 15,
    searches: "Up to 1,000 searches per month",
  },
  {
    name: "Compass",
    monthly: 99,
    yearly: 1099,
    savePct: 7,
    searches: "Up to 3,000 searches per month",
    trial: 7,
    featured: true,
  },
  {
    name: "Atlas",
    monthly: 199,
    yearly: 2199,
    savePct: 8,
    searches: "Up to 5,000 searches per month",
    trial: 14,
  },
];

/* What every plan includes, grouped (the live "All plans include" panel). */
export const PLAN_GROUPS = [
  {
    name: "Search and discovery",
    items: [
      "Natural-language queries: price, attributes and intent read from the sentence",
      "Conversational refinement: combine, remove or reset filters mid-conversation",
      "Never-zero-results recovery with typo correction and close alternatives",
    ],
  },
  {
    name: "Catalog understanding",
    items: [
      "Metafields and custom attributes indexed",
      "Out-of-stock items ranked down, not hidden",
      "Draft and archived products excluded",
    ],
  },
  {
    name: "Insights and reporting",
    items: [
      "Search-attributed checkouts captured through the Shopify Web Pixel",
      "Click-through, add-to-cart and cart-to-purchase rates per query",
      "Zero-result rate, trending terms and full query-to-purchase journey replay",
    ],
  },
  {
    name: "Setup and support",
    items: [
      "Install from the Shopify App Store. The search bar matches your theme automatically",
      "Catalogue stays current from Shopify product webhooks, with no manual re-indexing",
      "Deep theme-editor customisation, plus founder-led onboarding help",
    ],
  },
];

/* Growmerce Agent's plans, as its App Store listing has them. `minutes` is
   the plan's voice chat each month; `more` is what else sets the plan apart
   (everything in the plan below it is included). */
export type AgentPlan = { name: string; monthly: number; yearly?: number; minutes: string; more: string };
export const AGENT_PLANS: AgentPlan[] = [
  { name: "Starter", monthly: 99, yearly: 1099, minutes: "400 voice chat minutes", more: "14-day analytics history" },
  { name: "Plus", monthly: 199, yearly: 2199, minutes: "1,200 voice chat minutes", more: "Full analytics history and AI-powered insights" },
  { name: "Pro", monthly: 399, minutes: "3,000 voice chat minutes", more: "Priority support and custom feature requests" },
];
