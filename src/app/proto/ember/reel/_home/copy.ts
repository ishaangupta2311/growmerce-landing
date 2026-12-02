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
  { id: "sc-agent", name: "No one to ask" },
  { id: "sc-search", name: "Search can’t read" },
  { id: "sc-reels", name: "Showreel" },
  { id: "sc-studio", name: "Made by" },
  { id: "sc-end", name: "Cut" },
] as const;

/** The title card: who Growmerce is, above the headline, and what its tools are for, below it. */
export const HERO = {
  slate: "Growmerce · The AI studio for online stores",
  line: "Tools that help shoppers find it and buy it. No hiring. No code.",
} as const;

/* ------------------------------------------------------------------ */
/* Scenes 01 and 02, the problem films                                 */
/* ------------------------------------------------------------------ */

/* Each film plays in a staged store that has neither tool, and stops before
   any fix. Every number in them is that store's own on-screen UI (a result
   count, a filter count, a rating count, tabs open), never a claim about the
   world; products are the demo catalogue's. */

/** The Agent's film: the five problems of the studio's problem-statement film (v4), cut to one beat each. */
export const AGENT_FILM = {
  name: "Growmerce Agent",
  status: "Launching soon",
  cta: "See how Growmerce Agent answers",
  problems: ["Too many results", "Filters fail", "Choosing is exhausting", "The store doesn’t speak your language", "No one to ask"],
  /** The staged store's counts. */
  results: 211,
  filters: 271,
  ratings: "127,278",
  /** The three filters the shopper ticks. */
  picked: ["4★ & up", "Noise cancelling", "In-ear"],
  /** Spec-sheet jargon, made up for the staged store (no real brand's terms). */
  jargon: ["Quad-mic ENC", "Low-latency mode", "Turbo charge", "Dual-EQ profiles", "IPX4"],
  /** The shopper's words under each beat, as subtitles. The two Hinglish lines are the film's own, with a gloss. */
  subs: [
    { text: "“211 kinds of earbuds?”" },
    { text: "“Two left. One’s a speaker.”" },
    { text: "“Same look. Same rating.”" },
    { text: "“Turbo charge? Quad-mic what?”" },
    { text: "“They can’t even agree.”" },
    { text: "“Wait. Only on calls?”" },
    { text: "“I give up.”" },
    { text: "“Inme se… gym ke liye kaunsa hai?”", gloss: "Which of these is for the gym?" },
    { text: "“Sab English mein hai… kuch samajh nahi aa raha.”", gloss: "It’s all in English… I can’t follow any of it." },
    { text: "“Hello? Anyone?”" },
  ],
  /** The beat a still frame rests on (reduced motion): the last one. */
  still: 9,
} as const;

/** Growsearch's film: a search bar that can't read how people type. It ends with the shopper searching somewhere else. */
export const SEARCH_FILM = {
  name: "Growsearch",
  status: "Live",
  cta: "See how Growsearch finds it",
  beats: [4400, 4800, 4800, 4200],
  /** What the shopper types, beat by beat. The last one goes into a new tab's web search. */
  queries: ["cofee gear under $50", "coffee gear under $50", "linen shirt not white", "coffee gear under $50"],
  budget: 50,
  subs: ["“Nothing? Really?”", "“I said under $50.”", "“I said not white.”", "“I’ll look somewhere else.”"],
  still: 2,
} as const;

/* ------------------------------------------------------------------ */
/* Scene 03, the showreel: four short vertical reels                   */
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

/* The showreel is the studio's work, which the two problem films before it
   held back: what else the Agent does when asked, what Growsearch does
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
