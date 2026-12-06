/* Every word on the home page. Facts come from docs/redesign/reel-light-brief.md
   (the company, the Agent listing, Growsearch). Search results and the
   products in the Agent's chat are never written here: they come from the
   demo engine at render. */

import { href } from "../../_components/data";

const REEL = "/proto/ember/reel";

export const PLUSH = "/r2/reel/plush";
/** The demo catalogue's product cutouts, 256px, on transparent. */
export const CUTOUT = (name: string) => `/proto/catalog/256/${name}.webp`;

export const LINKS = {
  agent: `${REEL}/agent`,
  growsearch: `${REEL}/growsearch`,
  /* "Get early access" goes to the contact form Ember already has. */
  early: href.contact,
} as const;

/** The scenes, in running order. `id` is the section's anchor; `name` is the rail's label; `dark` scenes turn the rail light. */
export const SCENES: readonly { id: string; name: string; dark?: boolean }[] = [
  { id: "sc-title", name: "Title" },
  { id: "sc-agent", name: "No one to ask" },
  { id: "sc-search", name: "Search can’t see", dark: true },
  { id: "sc-reels", name: "Showreel" },
  { id: "sc-studio", name: "Made by" },
  { id: "sc-end", name: "Cut" },
];

/** The title card: who Growmerce is, above the headline, and what its tools are for, below it. */
export const HERO = {
  slate: "Growmerce · The AI studio for online stores",
  line: "Tools that help shoppers find it and buy it. No hiring. No code.",
} as const;

/* ------------------------------------------------------------------ */
/* Scenes 01 and 02, the problems                                      */
/* ------------------------------------------------------------------ */

/* Neither scene shows a fix; each stops on the problem and sends you to the
   tool's own page. A headline is [before, the accent word, after]. */

/**
 * Scene 01 turns five problems past as a carousel, one per step of the
 * scroll, and ends on the answer and the link out. The visitor picks how
 * they are shown: "Video" plays a highlight of each chapter of the studio's
 * own problem-statement film (v4); "Animation" restages each one in a made-up
 * store (see AGENT_SCENES).
 *
 * `from` and `to` are where a problem sits in that film, in seconds, and each
 * clip (p1.mp4 … p5.mp4) is exactly that stretch. `cut` is the highlight the
 * carousel plays, on a loop, in seconds into the clip. A line's `at` and `dur` are on
 * the film's clock, and its text is the narration, word for word, split
 * where a long line needs two captions. The two Hinglish lines are already
 * on screen in the footage's own bubble, with their meaning (`gloss`), so
 * the carousel does not caption them a second time.
 */
export const AGENT_FILM = {
  name: "Growmerce Agent",
  /** As on the studio's credits (scene 04). */
  role: "The one who talks",
  headline: ["Five ways a shopper gets", "stuck.", ""],
  cta: "See how Growmerce Agent fixes it",
  /** Where the carousel lands after the fifth problem. */
  payoff: { line: "Someone to ask." },
  /** The two ways to watch, on the toggle. */
  modes: { video: "Video", scenes: "Animation" },
  dir: "/r2/reel/films/agent",
  /** `accent` is the word of the title set in the italic serif. `soft`: the clip's own words run off its right edge, so that edge is faded. */
  problems: [
    { title: "Too many results", accent: "results", from: 1.7, to: 10.472, cut: [0, 8.7], soft: false },
    { title: "Filters fail", accent: "fail", from: 10.472, to: 23.53, cut: [4.5, 13], soft: false },
    { title: "Choosing is exhausting", accent: "exhausting", from: 23.53, to: 59.424, cut: [3.3, 11.9], soft: false },
    { title: "The store doesn’t speak your language", accent: "language", from: 59.424, to: 76.783, cut: [5.6, 16.6], soft: false },
    { title: "No one to ask", accent: "ask", from: 76.783, to: 82.769, cut: [0, 5.9], soft: true },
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

/**
 * The same five problems, restaged for the "Animation" mode in a made-up
 * store with the demo catalogue's own products (`cut` is a cutout's file
 * name). Nothing here is a claim about a real shop.
 */
export const AGENT_SCENES = {
  store: "kilnandkettle.shop",
  lines: ["One search. Hundreds of things.", "Two results left, and one is wrong.", "Same look, same rating, a few dollars apart.", "And its chatbot only does orders.", "In a real shop, you’d just ask someone."],
  many: {
    query: "something warm",
    count: "214 results",
    pages: ["1", "2", "3", "…", "18"],
    wall: [
      "merino-scarf-grey",
      "chunky-sweater-cream",
      "merino-beanie-rust",
      "wool-coat-camel",
      "shell-jacket-navy",
      "throw-blanket-oat",
      "rain-jacket-yellow",
      "travel-tumbler-black",
      "candle-amber",
      "hiking-boot-brown",
      "mug-sage",
      "linen-shirt-sand",
    ],
  },
  filters: {
    on: ["Warm", "Waterproof", "Under $50"],
    count: "2 results",
    left: [
      { cut: "merino-scarf-grey", name: "Merino Scarf" },
      { cut: "mug-sage", name: "Stoneware Mug", wrong: "A mug?" },
    ],
  },
  alike: {
    cut: "linen-shirt-sand",
    items: [
      { name: "Linen S1", meta: "★ 4.6 · $32", jargon: "AeroWeave™" },
      { name: "Linen S1 Pro", meta: "★ 4.6 · $34", jargon: "CoolDry+" },
      { name: "Linen S1 Air", meta: "★ 4.6 · $36", jargon: "FlexLoom™" },
    ],
    reviews: [
      { stars: "★★★★★", said: "“Perfect.”" },
      { stars: "★", said: "“Don’t buy.”" },
    ],
  },
  language: {
    said: "Sab English mein hai… kuch samajh nahi aa raha.",
    gloss: "It’s all in English… I can’t follow any of it.",
    who: "Store chatbot",
    reply: "I can help with orders and warranties.",
  },
  nobody: { said: "Which one should I get?", after: "No reply." },
} as const;

/**
 * Scene 02: one dark shelf, one search bar and a lens, and six things an
 * ordinary store search gets wrong, one per step of the scroll; then the
 * lights come on (`payoff`; its price is Growsearch's own, as on the showreel). `said` is the shopper's
 * (or the owner's) reaction. `find` is the product the lens shows was on the
 * shelf all along; names and prices are the demo catalogue's.
 */
export const SEARCH_FILM = {
  name: "Growsearch",
  headline: ["It’s on the shelf. Search can’t", "see", "it."],
  role: "The one who finds",
  cta: "See how Growsearch fixes it",
  payoff: { line: "Search that sees it.", note: "From $49 a month. 14 days free." },
  zero: "0 results",
  problems: [
    { title: "The search box doesn’t belong", accent: "belong", said: "It looks like another website." },
    { title: "It doesn’t get how people type", accent: "type", said: "Nothing? I was one letter off." },
    { title: "You can’t just say what you want", accent: "say", said: "Too many words for it." },
    { title: "No “Add to cart” in the results", accent: "results", said: "Open the page. Add. Go back." },
    { title: "It never read your blog", accent: "blog", said: "The blog recommends it. Search can’t find it." },
    { title: "The owner can’t see any of it", accent: "see", said: "But what did they search for?" },
  ],
  /** 1: a stock search box, in nobody's colours. */
  stock: { placeholder: "Search site…", go: "Go", links: ["coffee mugs", "coffee beans", "gift card"] },
  /** 2, 3 and 5: a typo, a sentence and a word only the blog uses, each with the thing it should have found. */
  typo: { q: "cofee gear under $50", find: { cut: "coffee-beans-ethiopia", name: "Ethiopia Beans · $16", note: "On the shelf all along" } },
  sentence: { q: "waterproof jacket for hiking under $100", find: { cut: "rain-jacket-yellow", name: "Rain Jacket · $89", note: "Waterproof. Under $100." } },
  blog: { q: "coffee set for beginners", find: { cut: "pour-over-set", name: "Pour-Over Set · $42", note: "The blog says “best for beginners”" } },
  /** 4: results, with nothing to do but open each one. */
  results: {
    q: "mug, beans, tumbler",
    count: "3 results",
    link: "View product",
    items: [
      { cut: "mug-sage", name: "Stoneware Mug" },
      { cut: "coffee-beans-ethiopia", name: "Ethiopia Beans" },
      { cut: "travel-tumbler-black", name: "Travel Tumbler" },
    ],
  },
  /** 6: the owner's reports, empty. */
  admin: { placeholder: "Search…", title: "Store admin · Reports", rows: ["Top searches", "Searches with no results", "What shoppers typed"], none: "No data" },
  /** The shelf, in order. The three finds sit where the lens can reach them on a laptop (ten across) and on a phone (the first twenty, five across). */
  shelf: [
    "linen-shirt-sky",
    "merino-scarf-grey",
    "running-shoe-black",
    "candle-amber",
    "canvas-tote-natural",
    "headphones-black",
    "vase-terracotta",
    "mug-sage",
    "cap-navy",
    "sunglasses-tortoise",
    "leather-backpack-tan",
    "travel-tumbler-black",
    "seltzer-ginger-lime",
    "coffee-beans-ethiopia",
    "wool-coat-camel",
    "speaker-sand",
    "rain-jacket-yellow",
    "hiking-boot-brown",
    "pour-over-set",
    "throw-blanket-oat",
    "hand-grinder-steel",
    "earbuds-white",
    "gooseneck-kettle-matte",
    "merino-beanie-rust",
    "lip-balm-trio",
    "night-cream",
    "weekender-olive",
    "chunky-sweater-cream",
    "linen-shirt-sage",
    "spf-50-fluid",
  ],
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
  /** A small line under the name, when the reel needs one. */
  status?: string;
  /** The short name on the reel rail. */
  rail: string;
  skin: Skin;
  /** How long each cut stays up, in ms. One entry per cut. */
  beats: number[];
  /** The cut an idle frame rests on (and where reduced motion starts). */
  poster: number;
};

/* The showreel is the studio's work, which the two problem scenes before it
   held back: what else the Agent does when asked, what Growsearch does
   when the shop does not sell the thing, what the owner keeps, and what it
   takes to set up. */
export const REELS: ReelMeta[] = [
  { key: "ask", name: "Growmerce Agent", rail: "Agent", skin: "orange", beats: [3800, 3800, 3800], poster: 2 },
  { key: "search", name: "Growsearch", rail: "Growsearch", skin: "sand", beats: [5600, 5600], poster: 0 },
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
