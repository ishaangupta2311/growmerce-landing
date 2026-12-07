/* Every claim on the v4 home ("The owner's desk"), with the live-site file it
   comes from. Nothing is new: it is the live copy in a shop owner's words. */

/** Four real searches, each run through the demo engine (search-engine.ts).
    What they prove is from src/components/site/Growsearch.tsx and HOME_FAQ 1-2
    in src/lib/faqs.ts: typos fixed, sentences understood, never an empty page. */
export const SEARCHES = [
  { key: "typo", label: "A typo and a budget", query: "cofee gear under $50", note: "Fixed the spelling. Kept it under $50." },
  { key: "colour", label: "Not that colour", query: "linen shirt not white", note: "Every linen shirt, minus the white one." },
  { key: "plain", label: "A plain sentence", query: "something warm for a rainy commute", note: "No product is called that. It still knew." },
  { key: "missing", label: "Something you don't sell", query: "kava drinks", note: "No empty page. The closest thing you do sell." },
] as const;

/** src/lib/faqs.ts "How long does setup take?". */
export const SETUP = [
  { title: "Install it", line: "From the Shopify App Store." },
  { title: "It matches your store", line: "It picks up your theme. Nothing to design." },
  { title: "Go live", line: "No developer needed." },
] as const;

/** src/components/site/PricingPlans.tsx: names, prices and search limits, unchanged. */
export const RATES = [
  { name: "Beacon", price: 49, searches: "5,000 searches a month" },
  { name: "Compass", price: 99, searches: "20,000 searches a month" },
  { name: "Atlas", price: 199, searches: "Unlimited searches" },
] as const;

/** PricingPlans.tsx footnote and HOME_FAQ "What does it cost". */
export const TERMS = ["14 days free", "No card needed", "Cancel any time"] as const;

/** src/components/site/nav-links.ts PRODUCTS: one live, two not yet. */
export const SHELF = [
  { key: "search", name: "Growsearch", status: "Live", line: "A search box that understands your shoppers." },
  { key: "assistant", name: "Shopping Assistant", status: "Soon", line: "Personal help for every shopper." },
  { key: "analytics", name: "Store Analytics", status: "Soon", line: "Your store's numbers, made clear." },
] as const;

/** The four titles of src/components/site/AiSection.tsx, in plain words. */
export const RULES = ["It only shows what you really sell.", "It works with the store you already have.", "Results show up right away.", "It's judged on sales, not hype."] as const;

/** Shortened from HOME_FAQ in src/lib/faqs.ts. */
export const QUESTIONS = [
  { q: "Will it change how my store looks?", a: "No. Shoppers use the same search box as always. Your theme, checkout and products stay exactly as they are." },
  { q: "What if a shopper wants something I don't sell?", a: "They see the closest thing you do sell, not an empty page. And you get a list of what people asked for." },
  { q: "How do I know it's working?", a: "It shows you which searches ended in a sale, so you can judge it by your own numbers." },
  { q: "What does it cost?", a: "Plans start at $49 a month. Every plan has a 14-day free trial with no card needed, and we never take a cut of your sales." },
] as const;
