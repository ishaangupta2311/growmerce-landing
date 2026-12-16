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

/* Every feature: the old site's feature rows (src/lib/growsearch-features.ts), shown as clips. */
export const FEATURES = {
  id: "features",
  name: "Every feature",
  title: "Everything your search bar should have been doing",
};

/* One price on Shopify and WooCommerce: a plan is picked first, then where the store is. The trial is Shopify's, so it is told on Shopify's answer. */
export const COST = { id: "price", name: "The price", title: "One flat monthly number per store.", facts: ["No cut of your sales"] };

export const END = { title: "Put it on your store." };
