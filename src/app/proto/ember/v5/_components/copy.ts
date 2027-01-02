/* Every claim on the v5 "Poster" home, with the live-site file it comes from.
   Nothing here is new: it is the live copy, cut down to poster length. */

/** The four searches the Growsearch poster runs. Each was checked against the
    demo engine (src/components/proto/search-engine.ts); counts in brackets. */
export const DEMOS = [
  { q: "cofee gear under $50", tab: "A typo", did: "Typo fixed. Budget kept." }, // 4
  { q: "linen shirt not white", tab: "Not white", did: "White left out." }, // 4
  { q: "something warm for a rainy commute", tab: "Plain words", did: "Plain words, understood." }, // 3
  { q: "kava drinks", tab: "Not in stock", did: "Not sold here. Closest thing shown." }, // 3
] as const;

/** The hero ticket's search (2 results). */
export const HERO_QUERY = "runing shoes under $100";

/** src/components/site/nav-links.ts PRODUCTS: one linked (live), two not yet. */
export const SHELF = [
  { key: "search", no: "01", name: "Growsearch", status: "Live", line: "A search bar that gets what shoppers mean." },
  { key: "assistant", no: "02", name: "Shopping Assistant", status: "Soon", line: "A helper for every shopper." },
  { key: "analytics", no: "03", name: "Store Analytics", status: "Soon", line: "Your store's numbers, made plain." },
] as const;

/** src/components/site/PlatformStrip.tsx: Shopify live, the other two "Coming soon". */
export const PLATFORMS = [
  { name: "Shopify", live: true },
  { name: "BigCommerce", live: false },
  { name: "WooCommerce", live: false },
] as const;

/** Four of the five titles in src/components/site/AiSection.tsx, in plain words. */
export const RULES = [
  { rule: "Nothing made up.", note: "Every result is a real product from your store, at its real price." },
  { rule: "Fits your store.", note: "It installs on the store you already run and matches its look." },
  { rule: "No waiting.", note: "Results show up right away." },
  { rule: "Judged on results.", note: "You see which searches led to an add to cart." },
] as const;

/** src/lib/faqs.ts "What does it cost, and can I try it first?" and "How long does setup take?". */
export const DEAL = ["14 days free", "No card needed", "No cut of your sales"] as const;
export const SETUP = "Set up in minutes. No developer needed.";

/** The tape under the hero. */
export const TAPE = ["Growmerce", "Apps for online stores", "Growsearch is live on Shopify", "14 days free"];
