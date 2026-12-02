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

/* Neither film shows a fix; each stops on the problem and sends you to the
   tool's own page. */

/**
 * The Agent's film is the studio's own problem-statement film (v4), cut into
 * its five problems: the footage, its narration and its sound. `from` and
 * `to` are where a problem sits in that film, in seconds; a line's `at` and
 * `dur` are on the same clock, and its text is the narration, word for word,
 * split where a long line needs two subtitles. The two Hinglish lines carry
 * a gloss.
 */
export const AGENT_FILM = {
  name: "Growmerce Agent",
  status: "Launching soon",
  cta: "See how Growmerce Agent answers",
  dir: "/r2/reel/films/agent",
  problems: [
    { title: "Too many results", from: 1.7, to: 10.472 },
    { title: "Filters fail", from: 10.472, to: 23.53 },
    { title: "Choosing is exhausting", from: 23.53, to: 59.424 },
    { title: "The store doesn’t speak your language", from: 59.424, to: 76.783 },
    { title: "No one to ask", from: 76.783, to: 82.769 },
  ],
  lines: [
    { at: 2.25, dur: 4.03, text: ["Search Amazon for earbuds, and you get over fifty thousand results."] },
    { at: 6.73, dur: 3.39, text: ["Even one brand’s own store lists two hundred and eleven."] },
    { at: 11.02, dur: 3.98, text: ["So you filter. Two hundred and seventy-one options to choose from."] },
    { at: 15.25, dur: 7.28, text: ["Brand. Rating. Noise cancelling.", "Two results left… and one isn’t even earbuds."] },
    { at: 24.08, dur: 2.76, text: ["Then comes the hardest part: choosing."] },
    { at: 26.99, dur: 4.34, text: ["Four Airdopes. Same look, same rating, a few hundred rupees apart."] },
    { at: 31.88, dur: 6.74, text: ["To tell them apart, you wade through jargon.", "ENx, BEAST Mode, ASAP Charge, and none of it explained."] },
    { at: 39.17, dur: 5.0, text: ["Then the reviews: a hundred and twenty-seven thousand ratings, and they can’t agree."] },
    { at: 46.17, dur: 6.6, text: ["And this noise cancellation? It only cleans up your calls.", "Miss that one line, and you buy the wrong pair."] },
    { at: 53.81, dur: 4.21, text: ["Or, twenty tabs later, you’re so worn out you buy nothing at all."] },
    { at: 59.97, dur: 5.08, text: ["And if English isn’t your first language, the whole store is a wall of words."] },
    { at: 65.25, dur: 3.07, text: ["Inme se… gym ke liye kaunsa hai?"], gloss: "Which of these is for the gym?" },
    { at: 68.63, dur: 3.08, text: ["Sab English mein hai… kuch samajh nahi aa raha."], gloss: "It’s all in English… I can’t follow any of it." },
    { at: 72.31, dur: 3.57, text: ["The store’s chatbot? It only handles orders and warranties."] },
    { at: 77.33, dur: 4.94, text: ["In a real shop, you’d just ask someone.", "Online, there’s no one to ask."] },
  ] as { at: number; dur: number; text: string[]; gloss?: string }[],
} as const;

/** Growsearch's film: a search bar that can't read how people type. It ends with the shopper searching somewhere else. */
export const SEARCH_FILM = {
  name: "Growsearch",
  status: "Live",
  cta: "See how Growsearch finds it",
  budget: 50,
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
  { key: "owner", name: "Growmerce", status: "For the owner", rail: "For you", skin: "bone", beats: [4200, 4600], poster: 1 },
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
