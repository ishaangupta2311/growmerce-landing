/* Every word on the Growsearch page, from the owner's content document (Dec
   2026). The four searches, the hero's queries and the price are in
   ../../../(site)/_components/screen/copy.ts. Search results are never
   written here: they come from the demo engine at render. */

import { HERO_QUERIES, PRICE, SCENES as REEL_SCENES, type SceneKey } from "../../../(site)/_components/screen/copy";

export { HERO_QUERIES, PRICE };
export type { SceneKey };

export const HERO = {
  line: "Shoppers ask your search bar the way they’d ask your best salesperson. Now it answers like one.",
  also: "Also on WooCommerce. Coming soon on BigCommerce.",
  cue: "Four real searches",
};

/** The four searches, each a scene. */
export const SEARCHES = REEL_SCENES.map((sc) => ({ ...sc, id: `scene-${sc.key}` }));

export const LEDGER = { id: "scene-log", name: "Your side", title: "Know What Shoppers Want Without Digging For It", line: "Growsearch watches every search and tells you what shoppers looked for, what they clicked, and what they wanted but couldn’t find." };

/* The features (src/lib/growsearch-features.ts), shown as clips. */
export const FEATURES = {
  id: "features",
  name: "Growsearch Features",
  title: "Everything Your Best Salesperson Would Do At The Search Bar",
};

/* One price on Shopify and WooCommerce: a plan is picked first, then where the store is. The trial is Shopify's, so it is told on Shopify's answer. */
export const COST = { id: "price", name: "The price", title: "One flat monthly number per store.", facts: ["No cut of your sales"] };

export const END = { title: "Install Growsearch On Your Store" };
