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

/* What every Shopify plan includes, one short line each. The details are in
   the help centre (src/lib/faqs.ts). */
export const PLAN_BENEFITS = [
  { icon: "talk", text: "Understands how shoppers really talk" },
  { icon: "typo", text: "Handles typos and suggests close matches" },
  { icon: "sync", text: "Keeps up with your products automatically" },
  { icon: "report", text: "Shows what shoppers search for and add to cart" },
  { icon: "theme", text: "Matches your store’s theme" },
  { icon: "help", text: "Setup help from the founders" },
] as const;

/* Growmerce Agent's plans, as its App Store listing has them. `minutes` is
   the plan's voice chat each month; `more` is what else sets the plan apart
   (everything in the plan below it is included). */
export type AgentPlan = { name: string; monthly: number; yearly?: number; minutes: string; more: string };
export const AGENT_PLANS: AgentPlan[] = [
  { name: "Starter", monthly: 99, yearly: 1099, minutes: "400 voice chat minutes", more: "14-day analytics history" },
  { name: "Plus", monthly: 199, yearly: 2199, minutes: "1,200 voice chat minutes", more: "Full analytics history and AI-powered insights" },
  { name: "Pro", monthly: 399, minutes: "3,000 voice chat minutes", more: "Priority support and custom feature requests" },
];
