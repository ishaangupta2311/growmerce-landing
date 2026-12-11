/* Every word on Home B, in one place. Facts come from
   docs/redesign/reel-light-brief.md; search results are never written here,
   they come from the demo engine at render. */

export const ROUTES = {
  agent: "/proto/ember/reel/agent",
  growsearch: "/proto/ember/reel/growsearch",
} as const;

export type SceneKey = "studio" | "agent" | "search" | "next" | "end";

/** The five frames on the board: what the slate says above each one. */
export const SCENES: { key: SceneKey; name: string; note: string }[] = [
  { key: "studio", name: "Growmerce", note: "AI studio for online stores" },
  { key: "agent", name: "Growmerce Agent", note: "Launching soon" },
  { key: "search", name: "Growsearch", note: "Live" },
  { key: "next", name: "Untitled", note: "Not shot yet" },
  { key: "end", name: "Your store", note: "On Shopify today" },
];

export const AGENT = {
  title: "A shop assistant on every page.",
  line: "Shoppers talk or type. It finds the right thing and adds it to the cart.",
  link: "See Growmerce Agent",
  /** What the shopper says in the frame; the products come from the demo engine. */
  ask: "something warm for a rainy commute",
  buy: "Add the first one to my cart.",
  greeting: "Hi! What are you looking for?",
};

export const SEARCH = {
  title: "Messy search. Still found.",
  line: "Typos, budgets, plain words. Growsearch reads them all.",
  link: "See Growsearch",
  queries: ["cofee gear under $50", "linen shirt not white", "something warm for a rainy commute", "kava drinks"],
};

export const NEXT = { title: "More on the way.", line: "Same goal every time: found, then bought." };

export const END = {
  line: "Growmerce is an AI studio for online stores.",
  platforms: [
    { name: "Shopify", when: "today" },
    { name: "WooCommerce", when: "later" },
    { name: "BigCommerce", when: "later" },
  ],
};

export const PLUSH = (name: string) => `/r2/reel/plush/${name}.webp`;
