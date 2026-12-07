/* Plain data, importable from server and client components alike. Prices and
   yearly figures are the live site's (src/components/site/PricingPlans.tsx). */
export type Plan = { name: string; monthly: number; yearly: number; searches: string; fit: string; featured?: boolean };

export const PLANS: Plan[] = [
  { name: "Beacon", monthly: 49, yearly: 499, searches: "5,000 searches a month", fit: "A store finding its feet." },
  { name: "Compass", monthly: 99, yearly: 1099, searches: "20,000 searches a month", fit: "Where most stores land.", featured: true },
  { name: "Atlas", monthly: 199, yearly: 2199, searches: "Unlimited searches", fit: "Big catalogues, busy bars." },
];
