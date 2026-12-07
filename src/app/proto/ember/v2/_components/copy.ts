/* Every claim on the v2 home, with the live-site file it was taken from.
   Nothing here is new: it is the live copy, shortened into plain words. */

import type { Faq } from "../../../../(site)/_components/data";

/** Three things Growsearch does, each proved by a real query on the phone.
    src/components/site/Growsearch.tsx (checklist) and src/lib/faqs.ts (HOME_FAQ 1-2). */
export const SKILLS = [
  { title: "Understands whole sentences", query: "something warm for a rainy commute" },
  { title: "Fixes typos by itself", query: "hedphones for the train" },
  { title: "Never shows an empty page", query: "kava drinks" },
] as const;

/** src/lib/faqs.ts "How long does setup take?". */
export const SETUP_STEPS = ["Install from the Shopify App Store", "It matches your store's look", "Go live. No developer needed."];

/** src/components/site/nav-links.ts PRODUCTS: one linked (live), two not yet. */
export const SHELF = [
  { key: "search", name: "Growsearch", status: "Live", line: "Search that understands your shoppers." },
  { key: "assistant", name: "Shopping Assistant", status: "Soon", line: "Personal help for every shopper." },
  { key: "analytics", name: "Store Analytics", status: "Soon", line: "Your store's numbers, made clear." },
] as const;

/** The titles of src/components/site/AiSection.tsx, in plain words. */
export const RULES = ["Only shows what you really sell.", "Works with the store you already have.", "Fast. Results show up right away.", "Judged on sales, not hype."];

/** Shortened from HOME_FAQ in src/lib/faqs.ts. */
export const HOME_V2_FAQ: Faq[] = [
  {
    q: "Does it replace my store's search bar?",
    a: "Yes. Shoppers use the same search box as always. Your theme, checkout and products stay exactly as they are.",
  },
  {
    q: "What if a shopper wants something I don't sell?",
    a: "They see the closest thing you do sell, not an empty page. You also get a list of what people asked for.",
  },
  {
    q: "How long does set-up take?",
    a: "A few minutes. Install it from the Shopify App Store and it matches your store's look. No developer needed.",
  },
  {
    q: "How do I know it's working?",
    a: "It shows you which searches ended in a sale, so you can judge it by your own numbers.",
  },
  {
    q: "What does it cost?",
    a: "Plans start at $49 a month. Every plan has a 14-day free trial with no card needed, and we never take a cut of your sales.",
  },
];
