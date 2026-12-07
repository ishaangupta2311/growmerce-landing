/* The three plans. Plain data, importable from server and client alike. */
export type Plan = { id: string; name: string; monthly: number; yearly: number; save: number; searches: string; glyph: "beacon" | "compass" | "globe"; featured?: boolean; line: string };

export const PLANS: Plan[] = [
  { id: "beacon", name: "Beacon", monthly: 49, yearly: 499, save: 15, searches: "5,000 searches a month", glyph: "beacon", line: "For a store finding out what its shoppers ask for." },
  { id: "compass", name: "Compass", monthly: 99, yearly: 1099, save: 7, searches: "20,000 searches a month", glyph: "compass", featured: true, line: "For a store where search already drives sales." },
  { id: "atlas", name: "Atlas", monthly: 199, yearly: 2199, save: 8, searches: "Unlimited searches", glyph: "globe", line: "For a store that lives on search volume." },
];

export const INCLUDED = [
  "Natural-language search",
  "Never-a-dead-end recovery",
  "Assistant and follow-ups",
  "Analytics and journey replay",
  "Theme matching",
];
