/* Plain data, importable from server and client components alike. */
export type Plan = { name: string; monthly: number; yearly: number; save: number; searches: string; fit: string; featured?: boolean };

export const PLANS: Plan[] = [
  { name: "Beacon", monthly: 49, yearly: 499, save: 15, searches: "5,000 searches / month", fit: "For a store finding its feet." },
  { name: "Compass", monthly: 99, yearly: 1099, save: 7, searches: "20,000 searches / month", fit: "Where most stores land.", featured: true },
  { name: "Atlas", monthly: 199, yearly: 2199, save: 8, searches: "Unlimited searches", fit: "For big catalogues and busy bars." },
];

export const INCLUDED = [
  "Natural-language search and typo correction",
  "Never-a-dead-end recovery",
  "AI assistant and follow-ups in the bar",
  "Add to cart from results",
  "Analytics, zero-result list and journey replay",
  "Automatic theme matching",
];

