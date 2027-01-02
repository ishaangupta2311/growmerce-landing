/* Every word and claim on the v3 home, with the live-site file it comes from.
   Nothing is new: it is the live copy, cut down to everyday words. Search
   results are never written here; they come from the demo engine at render. */

/** What the phone in the hero types, one after another. */
export const HERO_QUERIES = ["skincare under $20", "runing shoes under $100", "waterproof jacket under $150"];

export type SceneKey = "typo" | "not" | "plain" | "gap";

/**
 * The four searches the Growsearch page is built on. `query` is what the
 * scene's bar types; the words are the owner's content document's (Dec 2026):
 * the feature's name, its bold line, then the explanation.
 */
export const SCENES: { key: SceneKey; query: string; name: string; title: string; sub: string; lines: string[] }[] = [
  {
    key: "typo",
    query: "cofee gear under $50",
    name: "Typos",
    title: "Typo-Tolerant Search",
    sub: "Nobody spell-checks a search bar",
    lines: ["Someone types ‘moisturizr’ or ‘blutooth speker’ and still lands on the right product.", "Understands misspelled queries and finds relevant products"],
  },
  {
    key: "not",
    query: "linen shirt not white",
    name: "Exclusions",
    title: "Understands Exclusions",
    sub: "Knows what to show or leave out",
    lines: ["Shoppers type ‘sugar-free’ or ‘no caffeine’ and Growsearch leaves those products out, the way a good salesperson would.", "Understands exclusions while filtering out irrelevant options"],
  },
  {
    key: "plain",
    query: "something warm for a rainy commute",
    name: "Natural language",
    title: "Natural Language Search",
    sub: "Search the way you actually speak",
    lines: ["Try ‘a gift for my dad who likes hiking, under $50’.", "Just describe what you need, and Growsearch finds relevant matches."],
  },
  {
    key: "gap",
    query: "kava drinks",
    name: "Zero results",
    title: "Zero-Result Search Recovery",
    sub: "Out of stock doesn’t mean out of options",
    lines: ["It saves the sale your store would have lost, and nobody has to set up redirects by hand", "Get suggestions for relevant product alternatives"],
  },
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
export const PRICE = { from: 49, facts: ["No cut of your sales"] };

/** Shortened from HOME_FAQ in src/lib/faqs.ts. */
export const QUESTIONS = [
  { q: "Does it replace my store’s search bar?", a: "Yes. Shoppers use the same search box as always. Your theme, checkout and products stay exactly as they are." },
  { q: "How long does set-up take?", a: "A few minutes. Install it from the Shopify App Store and it matches your store’s look. No developer needed." },
  { q: "How do I know it’s working?", a: "It shows you which searches led shoppers to add a product to cart, so you can judge it by your own numbers." },
  { q: "What does it cost?", a: "Plans start at $49 a month. On Shopify, Compass comes with a 7-day free trial and Atlas with a 14-day one, and we never take a cut of your sales." },
];
