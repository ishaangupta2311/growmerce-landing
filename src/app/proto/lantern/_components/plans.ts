/* Names, prices and allowances as they are on the App Store listing, where
   the Buy buttons land. Plain data: importable from server and client alike. */
export type Plan = { name: string; monthly: number; yearly: number; searches: string; fit: string; featured?: boolean };

export const PLANS: Plan[] = [
  { name: "Beacon", monthly: 49, yearly: 499, searches: "5,000 searches a month", fit: "A store finding its feet." },
  { name: "Compass", monthly: 99, yearly: 1099, searches: "20,000 searches a month", fit: "Where most stores land.", featured: true },
  { name: "Atlas", monthly: 199, yearly: 2199, searches: "Unlimited searches", fit: "Big catalogues, busy bars." },
];

export const INCLUDED = [
  "Natural-language search",
  "Typo correction",
  "Never-a-dead-end recovery",
  "Shopping assistant and follow-ups",
  "Add to cart from results",
  "Analytics and zero-result list",
];

export const TRIAL = "14-day free trial · no card · billed through Shopify";
