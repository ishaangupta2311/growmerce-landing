/* Every word on home A. Facts come from docs/redesign/reel-light-brief.md
   (the company, the Agent listing, Growsearch). Search results and the
   products in the Agent's chat are never written here: they come from the
   demo engine at render. */

const REEL = "/proto/ember/reel";

export const LINKS = {
  agent: `${REEL}/agent`,
  growsearch: `${REEL}/growsearch`,
} as const;

/** The scenes, in running order. `id` is the section's anchor; `name` is the rail's label. */
export const SCENES = [
  { id: "sc-title", name: "Title" },
  { id: "sc-nobody", name: "Nobody there" },
  { id: "sc-agent", name: "They ask" },
  { id: "sc-search", name: "They type" },
  { id: "sc-studio", name: "Made by" },
  { id: "sc-end", name: "Cut" },
] as const;

/** What the shopper says to the phone in the title shot (all three are on the Agent's App Store slides). */
export const HERO_ASKS = ["Do you have this in black?", "Which one is better for running?", "Add it to my cart."];

/** Questions with nobody to answer them (scene 01). */
export const UNANSWERED = ["Is this one waterproof?", "Which is better for running?", "Do you have it in black?"];

/** What the shopper asks the Agent in scene 02. The answer is built from the engine's result for this sentence. */
export const AGENT_ASK = "something warm for a rainy commute";

/** What the phone types in scene 03 (all from the brief's list of queries that work well). */
export const SEARCH_QUERIES = ["cofee gear under $50", "linen shirt not white", "runing shoes under $100", "hedphones for the train"];
