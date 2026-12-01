/* Every word on Home C, in one place. Facts come from the round-4 brief
   (docs/redesign/reel-light-brief.md); nothing here is invented. Products and
   search results are never written here: they come from the catalogue and the
   demo engine at render. */

import { href } from "../../../_components/data";

export const PLUSH = "/r2/reel/plush";

export const LINKS = {
  agent: "/proto/ember/reel/agent",
  growsearch: "/proto/ember/reel/growsearch",
  /* "Get early access" goes to the contact form Ember already has. */
  early: href.contact,
} as const;

export type ReelKey = "company" | "agent" | "search" | "studio";
export type Skin = "bone" | "orange" | "sand" | "gold";

export type ReelMeta = {
  key: ReelKey;
  /** The name beside the avatar, like the account on a short video. */
  name: string;
  /** The small status beside the name. */
  status: string;
  /** The short name on the rail. */
  rail: string;
  /** What the stage slate calls it. */
  slate: string;
  skin: Skin;
  /** How long each cut stays up, in ms. One entry per cut. */
  beats: number[];
  /** The cut an idle frame rests on (and where reduced motion starts). */
  poster: number;
};

export const REELS: ReelMeta[] = [
  {
    key: "company",
    name: "Growmerce",
    status: "AI studio",
    rail: "Growmerce",
    slate: "The company",
    skin: "bone",
    beats: [3600, 4200],
    poster: 1,
  },
  {
    key: "agent",
    name: "Growmerce Agent",
    status: "Launching soon",
    rail: "Agent",
    slate: "Growmerce Agent",
    skin: "orange",
    beats: [3800, 5200, 5200],
    poster: 1,
  },
  {
    key: "search",
    name: "Growsearch",
    status: "Live",
    rail: "Growsearch",
    slate: "Growsearch",
    skin: "sand",
    beats: [5600, 5600, 5600],
    poster: 0,
  },
  {
    key: "studio",
    name: "Growmerce",
    status: "The studio",
    rail: "Studio",
    slate: "The studio",
    skin: "gold",
    beats: [3600, 3600],
    poster: 0,
  },
];

/** One headline per reel, at most one short line. */
export const COPY = {
  company: { line: "For online stores. No hiring. No code." },
  agent: {
    title: "Shoppers just ask.",
    line: "It finds it, points to it, adds it to the cart.",
    link: "Meet the Agent",
  },
  search: {
    title: "Messy search. Found anyway.",
    line: "From $49 a month. 14 days free.",
    link: "See Growsearch",
  },
  studio: {
    title: "One studio. More on the way.",
    line: "Growmerce Agent is launching soon.",
    cta: "Get early access",
  },
} as const;

/** What the shopper says out loud in the Agent reel, cut by cut. */
export const SAID = [
  "Something for music on my commute.",
  "Something for music on my commute.",
  "Add the earbuds to my cart.",
];

/** What the phone types in the Growsearch reel: a typo with a budget, a "not", and a thing the shop doesn't sell. */
export const QUERIES = [
  "cofee gear under $50",
  "linen shirt not white",
  "kava drinks",
];

/** Shopify is live; the other two are next (brief: "Shopify now; WooCommerce and BigCommerce later"). */
export const PLATFORMS = [
  {
    name: "Shopify",
    logo: "/img/logos/logo-shopify.svg",
    w: 261,
    h: 75,
    when: "Today",
  },
  {
    name: "WooCommerce",
    logo: "/img/logos/logo-woocommerce.png",
    w: 777,
    h: 158,
    when: "Next",
  },
  {
    name: "BigCommerce",
    logo: "/img/logos/logo-bigcommerce-wordmark.png",
    w: 492,
    h: 112,
    when: "Next",
  },
] as const;
