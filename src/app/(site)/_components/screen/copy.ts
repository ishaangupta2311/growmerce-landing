/* Every word and claim on the v3 home, with the live-site file it comes from.
   Nothing is new: it is the live copy, cut down to everyday words. Search
   results are never written here; they come from the demo engine at render. */

/** What the phone in the hero types, one after another. */
export const HERO_QUERIES = ["skincare under $20", "runing shoes under $100", "waterproof jacket under $150"];

export type SceneKey = "typo" | "not" | "plain" | "gap";

/**
 * The four searches the page is built on. Each is a thing Growsearch is said
 * to do on the live site: src/components/site/Growsearch.tsx (typos, meaning),
 * src/components/site/AiSection.tsx ("linen shirt but not white", "something
 * warm for a rainy commute", price read from the sentence) and src/lib/faqs.ts
 * (HOME_FAQ 2: what happens when you don't stock it).
 */
export const SCENES: { key: SceneKey; slate: string; query: string; title: string; line: string }[] = [
  { key: "typo", slate: "The typo", query: "cofee gear under $50", title: "Spelled wrong. Found anyway.", line: "The spelling got fixed and the budget was kept." },
  { key: "not", slate: "The “not that one”", query: "linen shirt not white", title: "Not white means not white.", line: "Five linen shirts on the shelf. Four make the cut." },
  { key: "plain", slate: "The plain-words ask", query: "something warm for a rainy commute", title: "They say it their way.", line: "No product names and no filters. Just what they need." },
  { key: "gap", slate: "The thing you don’t sell", query: "kava drinks", title: "Never an empty page.", line: "You don’t sell kava, so they see the closest thing you do." },
];

/** src/components/site/nav-links.ts PRODUCTS: one has a page (live), two do not yet. */
export const SHELF = [
  { key: "search", name: "Growsearch", status: "Live", line: "Search that understands your shoppers.", icon: "/r2/ember/E-04gs-384.webp" },
  { key: "assistant", name: "Shopping Assistant", status: "Soon", line: "Personal help for every shopper.", icon: "/r2/ember/E-04b-384.webp" },
  { key: "analytics", name: "Store Analytics", status: "Soon", line: "Your store’s numbers, made clear.", icon: "/r2/ember/E-04d-384.webp" },
] as const;

/** src/components/site/PlatformStrip.tsx: Shopify is live, the other two are not yet. */
export const PLATFORMS = [
  { name: "Shopify", logo: "/img/logos/logo-shopify.svg", w: 261, h: 75, live: true },
  { name: "WooCommerce", logo: "/img/logos/logo-woocommerce.png", w: 777, h: 158, live: false },
  { name: "BigCommerce", logo: "/img/logos/logo-bigcommerce-wordmark.png", w: 492, h: 112, live: false },
] as const;

/** src/lib/faqs.ts "How long does setup take?". */
export const SETUP = ["Install it from the Shopify App Store", "It matches your store’s look", "Go live. No developer needed."];

/** src/lib/faqs.ts "What does it cost, and can I try it first?" and src/components/site/PricingPlans.tsx. */
export const PRICE = { from: 49, facts: ["14 days free", "No card needed", "No cut of your sales"] };

/** Shortened from HOME_FAQ in src/lib/faqs.ts. */
export const QUESTIONS = [
  { q: "Does it replace my store’s search bar?", a: "Yes. Shoppers use the same search box as always. Your theme, checkout and products stay exactly as they are." },
  { q: "How long does set-up take?", a: "A few minutes. Install it from the Shopify App Store and it matches your store’s look. No developer needed." },
  { q: "How do I know it’s working?", a: "It shows you which searches ended in a sale, so you can judge it by your own numbers." },
  { q: "What does it cost?", a: "Plans start at $49 a month. Every plan has a 14-day free trial with no card, and we never take a cut of your sales." },
];
