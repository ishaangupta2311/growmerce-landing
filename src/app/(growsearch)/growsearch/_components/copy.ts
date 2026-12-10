/* Every word on the Growsearch page. The searches, their slates and one-line
   captions, the hero's queries and the price are the Search Reel's
   (../../../v3/_components/copy.ts, where each one cites its source on the
   live site). This page only cuts them down. Search results are never
   written here: they come from the demo engine at render. */

import { HERO_QUERIES, PRICE, SCENES as REEL_SCENES, type SceneKey } from "../../../(site)/_components/screen/copy";

export { HERO_QUERIES, PRICE };
export type { SceneKey };

export const HERO = {
  line: "Typos, budgets, “not white”. It reads the whole sentence.",
  cue: "Four real searches",
};

/** The four searches, each a scene. */
export const SEARCHES = REEL_SCENES.map((sc) => ({ ...sc, id: `scene-${sc.key}` }));

export const LEDGER = { id: "scene-log", name: "Your side", title: "You’ll see what they searched.", line: "And what you don’t sell yet." };

/* Every feature, in the old site's words: its features page
   (src/lib/growsearch-features.ts, title and group lines from
   proto/classic/growsearch/features) and the pricing page's "All plans
   include" list (lib/pricing-plans). */
export const FEATURES = {
  id: "features",
  name: "Every feature",
  title: "Everything your search bar should have been doing",
  feel: { name: "What your shoppers get", line: "They never see the technology. They just stop hitting dead ends." },
  see: { name: "What you see", line: "The half of Growsearch that shows up in your merchant dashboard." },
};

export const COST = { id: "price", name: "The price", title: "Try it free for 14 days.", facts: ["No card needed", "No cut of your sales"] };

export const END = { title: "Put it on your store." };
