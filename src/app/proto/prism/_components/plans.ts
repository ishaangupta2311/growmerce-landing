/* Plain data, importable from server and client components alike. Prices
   match the live pricing page: billed through Shopify, 14-day trial, no card.
   Answers are shortened from src/lib/faqs.ts, never invented. */
export type Plan = { name: string; monthly: number; yearly: number; save: number; searches: string; fit: string; featured?: boolean };

export const PLANS: Plan[] = [
  { name: "Beacon", monthly: 49, yearly: 499, save: 15, searches: "5,000 searches a month", fit: "A store finding its feet." },
  { name: "Compass", monthly: 99, yearly: 1099, save: 7, searches: "20,000 searches a month", fit: "Where most stores land.", featured: true },
  { name: "Atlas", monthly: 199, yearly: 2199, save: 8, searches: "Unlimited searches", fit: "Big catalogues, busy bars." },
];

export const POINTS = ["Every feature included", "Search analytics", "Shopify billing"];

export const INCLUDED = [
  "Natural-language search and typo correction",
  "Never-a-dead-end recovery",
  "The shopping assistant and follow-ups",
  "Add to cart from results",
  "Analytics: every search, including the empty ones",
  "Automatic theme matching",
];

export type Faq = { q: string; a: string };

export const PRICING_FAQ: Faq[] = [
  { q: "Is there really a free trial?", a: "Yes. 14 days on every plan, no card required. Watch what your own shoppers search for before you decide anything." },
  { q: "What counts as a search?", a: "One shopper query. Follow-ups in the same conversation, like “only under $20”, are part of that session, not new searches." },
  { q: "What if I go over my searches?", a: "Search keeps working; nothing switches off mid-month. We'll flag it and suggest the tier that fits." },
];

export const GROWSEARCH_FAQ: Faq[] = [
  { q: "Does it match my theme?", a: "Yes, automatically. There is nothing to design." },
  { q: "What if I don't stock what they ask for?", a: "It offers the nearest real shelf and logs what was asked, so you know what to stock next." },
  { q: "How long does install take?", a: "Minutes. Install from the Shopify App Store and switch it on." },
];
