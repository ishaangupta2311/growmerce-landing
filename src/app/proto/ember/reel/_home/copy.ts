/* Every word on the home page. Facts come from docs/redesign/reel-light-brief.md
   (the company, the Agent listing, Growsearch). Search results and the
   products in the Agent's chat are never written here: they come from the
   demo engine at render. */

import { href } from "../../_components/data";

const REEL = "/proto/ember/reel";

export const PLUSH = "/r2/reel/plush";

export const LINKS = {
  agent: `${REEL}/agent`,
  growsearch: `${REEL}/growsearch`,
  /* "Get early access" goes to the contact form Ember already has. */
  early: href.contact,
} as const;

/** The scenes, in running order. `id` is the section's anchor; `name` is the rail's label. */
export const SCENES = [
  { id: "sc-title", name: "Title" },
  { id: "sc-nobody", name: "Nobody there" },
  { id: "sc-agent", name: "They ask" },
  { id: "sc-search", name: "They type" },
  { id: "sc-reels", name: "Showreel" },
  { id: "sc-studio", name: "Made by" },
  { id: "sc-end", name: "Cut" },
] as const;

/** The title card: who Growmerce is, above the headline, and what its tools are for, below it. */
export const HERO = {
  slate: "Growmerce · The AI studio for online stores",
  line: "Tools that help shoppers find it and buy it. No hiring. No code.",
} as const;

/** Scene 01, the company-level problem: shoppers who start to ask and trail off, because nobody is there. Kept
    unfinished on purpose, so the two films that follow get to tell the specific stories. */
export const UNANSWERED = ["Looking for…", "Do you have…?", "Which one…?"];

/* ------------------------------------------------------------------ */
/* Scenes 02 and 03, the problem films                                 */
/* ------------------------------------------------------------------ */

/* Each film plays in a store that has neither tool, and stops before any
   fix. The stores, their search results and the "1–2 business days" note are
   staged failures, not data; products are the demo catalogue's. */
export const AGENT_FILM = {
  name: "Growmerce Agent",
  status: "Launching soon",
  cta: "See how Growmerce Agent answers",
  /** The product on the page (a catalogue id). Its blurb says nothing about rain. */
  product: "leather-backpack-tan",
  question: "Is this one waterproof?",
  /** How long each beat holds, in ms. */
  beats: [3200, 3200, 3400, 3400, 2800],
  /** The shopper's words under each beat, as subtitles. */
  subs: ["“Is this one waterproof?”", "“It doesn’t say.”", "“A contact form?”", "“One to two days?”", "“Never mind.”"],
  /** The beat a still frame rests on (reduced motion). */
  still: 3,
} as const;

export const SEARCH_FILM = {
  name: "Growsearch",
  status: "Live",
  cta: "See how Growsearch finds it",
  beats: [4400, 4800, 4800, 2800],
  /** What the shopper types, beat by beat (the last beat is the closed tab). */
  queries: ["cofee gear under $50", "coffee gear under $50", "linen shirt not white"],
  budget: 50,
  subs: ["“Nothing? Really?”", "“I said under $50.”", "“I said not white.”", "“Forget it.”"],
  still: 2,
} as const;

/* ------------------------------------------------------------------ */
/* Scene 04, the showreel: four short vertical reels                   */
/* ------------------------------------------------------------------ */

export type ReelKey = "ask" | "search" | "owner" | "setup";
export type Skin = "bone" | "orange" | "sand" | "gold";

export type ReelMeta = {
  key: ReelKey;
  /** The name beside the avatar, like the account on a short video. */
  name: string;
  /** The small status beside the name. */
  status: string;
  /** The short name on the reel rail. */
  rail: string;
  skin: Skin;
  /** How long each cut stays up, in ms. One entry per cut. */
  beats: number[];
  /** The cut an idle frame rests on (and where reduced motion starts). */
  poster: number;
};

/* The showreel is the rest of the studio's work, the parts scenes 02 and 03
   did not show: what else the Agent does when asked, what Growsearch does
   when the shop does not sell the thing, what the owner keeps, and what it
   takes to set up. */
export const REELS: ReelMeta[] = [
  { key: "ask", name: "Growmerce Agent", status: "Launching soon", rail: "Agent", skin: "orange", beats: [3800, 3800, 3800], poster: 2 },
  { key: "search", name: "Growsearch", status: "Live", rail: "Growsearch", skin: "sand", beats: [5600, 5600], poster: 0 },
  { key: "owner", name: "Growmerce", status: "For the owner", rail: "Owner", skin: "bone", beats: [4200, 4600], poster: 1 },
  { key: "setup", name: "Growmerce", status: "The studio", rail: "Setup", skin: "gold", beats: [3600, 3600], poster: 0 },
];

/** One headline per reel, at most one short line. */
export const REEL_COPY = {
  ask: { title: "Offers. Orders. Just ask.", link: "Meet the Agent" },
  search: { title: "Not on the shelf? Here’s the closest.", line: "From $49 a month. 14 days free.", link: "See Growsearch" },
  owner: { title: "You read every conversation.", line: "Its name, look and instructions are yours." },
  setup: { title: "No hiring. No code.", line: "On Shopify today. More stores next." },
} as const;

/** What else a shopper can ask the Agent for, cut by cut (all three are on its App Store listing). */
export const ASKS = [
  { said: "Any offers on today?", does: "Shares your current offers" },
  { said: "Where’s my order?", does: "Looks up their order", note: "Signed-in customers" },
  { said: "Take me to the returns page.", does: "Opens the page" },
] as const;

/** What the Growsearch reel types: a thing the shop doesn't sell, then a "not". */
export const REEL_QUERIES = ["kava drinks", "linen shirt not white"];

/** The first lines of the conversations in the owner's inbox: the same things shoppers say elsewhere on this page. */
export const INBOX = ["Something warm for a rainy commute?", "Do you have this in black?", "Which one is better for running?", "Any offers on today?"];

/** Shopify is live; the other two are next (brief: "Shopify now; WooCommerce and BigCommerce later"). */
export const PLATFORMS = [
  { name: "Shopify", logo: "/img/logos/logo-shopify.svg", w: 261, h: 75, when: "Today" },
  { name: "WooCommerce", logo: "/img/logos/logo-woocommerce.png", w: 777, h: 158, when: "Next" },
  { name: "BigCommerce", logo: "/img/logos/logo-bigcommerce-wordmark.png", w: 492, h: 112, when: "Next" },
] as const;
