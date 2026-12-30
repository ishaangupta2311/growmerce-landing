export type FeatureRowData = {
  eyebrow: "SMART FILTERING" | "SHOPPER EXPERIENCE" | "BUYER EXPERIENCE" | "PERFORMANCE" | "MERCHANT INSIGHTS";
  title: string;
  bullets: string[];
  group: "feel" | "see";
  /**
   * Base path of this row's demo clip. One value names all three files the
   * encode produces: `<base>.av1.mp4`, the `<base>.mp4` fallback, and the
   * `<base>.jpg` poster. Rows without one show a placeholder.
   */
  videoSrc?: string;
};

/*
 * From Figma frame 272:264 ("PERFORMACE" fixed to "PERFORMANCE"). Bullets
 * marked Figma-sourced are copied as given in the brief; the rest were left
 * empty in Figma and are written here from the real feature set (natural-
 * language + conversational filtering, instant add-to-cart, native-then-AI
 * result layering, the analytics Growsearch actually tracks, trending
 * terms, and the ranked opportunities panel).
 *
 * Eight titles, in the owner's content document's words and order (Dec 2026).
 */
export const FEATURE_ROWS: FeatureRowData[] = [
  {
    eyebrow: "SMART FILTERING",
    title: "Search the way you speak",
    bullets: [
      "Understands price, attributes, and intent in plain language",
      "Handles vague or loosely-worded queries",
      "Filters combine, adjust, or reset instantly",
    ],
    group: "feel",
    videoSrc: "/video/plain-language",
  },
  {
    eyebrow: "SMART FILTERING",
    title: "Narrow your results, not options",
    bullets: [
      "Combine, remove, or reset filters without losing your place",
      "Ask a follow-up instead of starting a new search",
      "Works on top of your existing catalogue, nothing to rebuild",
    ],
    group: "feel",
    videoSrc: "/video/endless-refinement",
  },
  {
    eyebrow: "SHOPPER EXPERIENCE",
    title: "No exact match? Keep exploring",
    bullets: [
      "No typos, no gaps, no empty search bar. Shoppers always land on something they can buy",
      "Recovers from typos and out-of-stock automatically",
      "Suggests close alternatives",
    ],
    group: "feel",
    videoSrc: "/video/never-a-dead-end",
  },
  {
    eyebrow: "BUYER EXPERIENCE",
    title: "Find the next best match",
    bullets: [
      "When the exact product isn't there, shoppers see relevant alternatives, not a dead page",
      "Related products shown automatically",
      "No generic “no matches found”",
    ],
    group: "feel",
    videoSrc: "/video/close-enough",
  },
  {
    eyebrow: "PERFORMANCE",
    title: "Quick results and relevant matches",
    bullets: [
      "Native results appear instantly, before any AI runs",
      "Semantic ranking and AI matches layer in on top, never instead",
      "No spinner while a model makes up its mind",
    ],
    group: "feel",
    videoSrc: "/video/fast-first",
  },
  {
    eyebrow: "SMART FILTERING",
    title: "Let the assistant choose for you",
    bullets: [
      "Shoppers hand off the filtering to the assistant instead of clicking through menus",
      "“Only under $20” → results filtered live",
      "Works on top of any existing search",
    ],
    group: "feel",
    videoSrc: "/video/assistant-narrowing",
  },
  {
    eyebrow: "MERCHANT INSIGHTS",
    title: "Reports what shoppers searched and clicked",
    bullets: [
      "See exactly what shoppers searched, what the AI said, and what they clicked, end to end",
      "Replays the exact sequence of queries, AI responses and product actions, timestamped",
      "AI responses shown alongside",
    ],
    group: "see",
    videoSrc: "/video/visitor-journeys",
  },
  {
    eyebrow: "MERCHANT INSIGHTS",
    title: "Flags products shoppers want that you don’t carry",
    bullets: [
      "Missing products, skipped results and slow queries surfaced as ranked opportunities",
      "“strip” has no exact match, 2 searches; consider adding the product",
      "Sorted into fix first and worth checking, from the last 30 days of search activity",
    ],
    group: "see",
    videoSrc: "/video/search-opportunities",
  },
];
