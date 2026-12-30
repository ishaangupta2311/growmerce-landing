/* Every word on the home page. The words are the owner's content document
   (Dec 2026), with the names spelled as the logo and the App Store have them:
   Growmerce, Growsearch. Search results are never written here: they come
   from the demo engine at render. */

import { reelHref } from "../_components/reel";

export const PLUSH = "/r2/reel/plush";
/** The demo catalogue's product cutouts, 256px, on transparent. */
export const CUTOUT = (name: string) => `/proto/catalog/256/${name}.webp`;

export const LINKS = {
  agent: reelHref.agent,
  growsearch: reelHref.growsearch,
  woo: reelHref.woo,
} as const;

/** The scenes, in running order. `id` is the section's anchor; `name` is the rail's label; `dark` scenes turn the rail light. */
export const SCENES: readonly { id: string; name: string; dark?: boolean }[] = [
  { id: "sc-title", name: "Title" },
  { id: "sc-agent", name: "Why buyers leave" },
  { id: "sc-search", name: "Search can’t see", dark: true },
  { id: "sc-reels", name: "In action" },
  { id: "sc-studio", name: "The AI staff" },
  { id: "sc-stores", name: "Testimonials" },
  { id: "sc-faq", name: "Questions" },
  { id: "sc-end", name: "Get started" },
];

/** The title card: who Growmerce is, above the headline, and what its tools are for, below it. */
export const HERO = {
  slate: "Growmerce: Smarter AI For E-Commerce Stores",
  line: "AI tools that help shoppers find what they’re looking for and help stores boost sales.",
  more: "It answers shoppers, finds products, and helps them check out, with no one on your team running it.",
  meet: "Meet Your AI Staff",
  see: "See It In Action",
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
 * `from` and `to` are where a problem sits in that film, in seconds. `cut` is
 * the highlight the carousel plays, in seconds after `from`, and each clip
 * (p1.mp4 … p5.mp4, poster p1.jpg … p5.jpg) is exactly that highlight and no
 * more, so it starts without a seek and is small enough to fetch ahead. A line's `at` and `dur` are on
 * the film's clock, and its text is the narration, word for word, split
 * where a long line needs two captions. The two Hinglish lines are already
 * on screen in the footage's own bubble, with their meaning (`gloss`), so
 * the carousel does not caption them a second time.
 */
export const AGENT_FILM = {
  name: "Growmerce Agent",
  headline: ["Here’s Why Your Store", "Loses Buyers", ""],
  cta: "See how Growmerce Agent fixes it",
  /** Where the carousel lands after the fifth problem. */
  payoff: { line: ["Another hire won’t fix this.", "Neither will another tool someone has to manage."] },
  dir: "/r2/reel/films/agent",
  /** `accent` is the word of the title set in the italic serif. */
  problems: [
    { title: "Shoppers scroll through endless options and give up", accent: "give up", from: 1.7, to: 10.472, cut: [0, 8.7] },
    { title: "Filters make the right product harder to find", accent: "harder to find", from: 10.472, to: 23.53, cut: [4.5, 13] },
    { title: "Similar products leave shoppers unsure what to pick", accent: "unsure", from: 23.53, to: 59.424, cut: [3.3, 11.9] },
    { title: "Your store doesn’t speak their language", accent: "language", from: 59.424, to: 76.783, cut: [5.6, 16.6] },
    { title: "Shoppers need help, but there’s no one to ask", accent: "no one to ask", from: 76.783, to: 82.769, cut: [0, 5.9] },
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
 * lights come on (`payoff`; its price is Growsearch's own, as on the showreel). `find` is the product the lens shows was on the
 * shelf all along; names and prices are the demo catalogue's.
 */
export const SEARCH_FILM = {
  name: "Growsearch",
  headline: ["It’s on the shelf. Search can’t", "see", "it."],
  cta: "See how Growsearch fixes it",
  /** The end card: [before, the accent word, after], what Growmerce brings, and what that does. */
  payoff: {
    line: ["Turn Your Searches Into ", "Sales", ""],
    sub: "Growmerce brings AI-powered shopping assistance and intelligent product search to your store.",
    does: ["Understands shopper intent", "Recovers lost searches", "Product discovery is the revenue driver", "Corrects typos and reads synonyms", "Turns your visitors into buyers"],
  },
  zero: "0 results",
  problems: [
    { title: "The search box doesn’t belong", accent: "belong" },
    { title: "It doesn’t get how people type", accent: "type" },
    { title: "You can’t just say what you want", accent: "say" },
    { title: "No “Add to cart” in the results", accent: "results" },
    { title: "It never read your blog", accent: "blog" },
    { title: "The owner can’t see any of it", accent: "see" },
  ],
  /** 1: a theme's stock search box, in nobody's colours. */
  stock: { placeholder: "Search site…" },
  /** 2, 3 and 5: a typo, a sentence and a word only the blog uses, each with the thing it should have found. */
  typo: { q: "cofee gear under $50", find: { cut: "coffee-beans-ethiopia", name: "Ethiopia Beans · $16" } },
  sentence: { q: "waterproof jacket for hiking under $100", find: { cut: "rain-jacket-yellow", name: "Rain Jacket · $89" } },
  blog: { q: "coffee set for beginners", find: { cut: "pour-over-set", name: "Pour-Over Set · $42" } },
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
  /** 6: the owner's search analytics, empty. The rows are what the live Growsearch page says its analytics show. */
  admin: { placeholder: "Search…", title: "Search analytics", rows: ["Top searches", "Zero-result rate", "Search-attributed revenue"], none: "No data" },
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

/**
 * Scene 05: three stores, their number from Growsearch's own dashboard, and
 * what each says. Names, figures and quotes are the owner's document's
 * (Dec 2026), word for word.
 */
export const STORES = {
  slate: "Testimonials",
  cta: "Explore Case Studies",
  list: [
    {
      name: "Mitra9",
      number: "7.3%",
      what: "Add-to-Cart Rate",
      from: "96 searches tracked, with 7 leading to add-to-cart actions.",
      quote: "We can now see what customers are searching for, which products they're clicking, and where we're missing opportunities. Having that information in one dashboard gives us a much clearer view of how shoppers interact with our store.",
      face: "role/owner-thumbs-up",
    },
    {
      name: "Kratomade",
      number: "6.4%",
      what: "Add-to-Cart Rate",
      from: "376 searches tracked, with 24 leading to add-to-cart actions.",
      quote: "What matters to us is knowing what shoppers actually look for. We can see which searches lead to product clicks and cart additions, but also where customers aren't finding what they want. That helps us identify what deserves attention.",
      face: "p-thumbs-up",
    },
    {
      name: "Vibes Beverages",
      number: "20%",
      what: "No-Result Search Rate",
      from: "25 searches tracked, highlighting queries that returned no matching results.",
      quote: "It's useful to see the searches that aren't working, not just the ones that are. We can identify what shoppers are looking for and spot gaps in our product discovery experience that we might otherwise miss.",
      face: "role/team-thinker",
    },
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

/* The showreel shows the tools at work, one reel each: the Agent answering
   and acting on its own, Growsearch reading imperfect searches, the owner's
   control over both, and setting it up. */
export const REELS: ReelMeta[] = [
  { key: "ask", name: "Growmerce Agent", rail: "Growmerce Agent", skin: "orange", beats: [4800, 4800, 4800, 4800], poster: 3 },
  { key: "search", name: "Growsearch", rail: "Growsearch", skin: "sand", beats: [5600, 5200, 5200, 5200], poster: 0 },
  { key: "owner", name: "Growmerce", status: "For the owner", rail: "Your Control", skin: "bone", beats: [3800, 5200, 5200, 4800], poster: 3 },
  { key: "setup", name: "Growmerce", status: "Installing", rail: "Easy Setup", skin: "gold", beats: [3800, 5200, 4600], poster: 2 },
];

/** The words beside a reel, from the owner's document, and the caption under each cut ("on-screen highlights"). */
export const REEL_COPY: Record<ReelKey, { title: string; lines: string[]; list?: boolean; cta: string; href: string; caps: string[] }> = {
  ask: {
    title: "Your Store’s AI Assistant",
    lines: ["Shoppers ask. Agent answers.", "From product questions to offers and order information, Growmerce Agent helps customers through voice or chat.", "All through natural conversations."],
    cta: "Meet Growmerce Agent",
    href: LINKS.agent,
    caps: ["Answers shopper questions", "Shares current offers", "Helps with order inquiries and more", "Assists with product choices and cart additions"],
  },
  search: {
    title: "AI-Powered E-\u2060Commerce Search",
    lines: ["AI-powered e-commerce search to understand shopper intent", "Suggests relevant products"],
    cta: "Explore Growsearch",
    href: LINKS.growsearch,
    caps: ["Understands natural-language searches", "Corrects typos and recognizes synonyms", "Finds relevant product matches", "Suggests alternatives when available"],
  },
  owner: {
    title: "Your Store, Your Rules",
    lines: ["Set your instructions once. Agent follows them in every conversation.", "Check in when you want."],
    cta: "Explore Your Controls",
    href: `${LINKS.agent}#scene-yours`,
    caps: ["Customize appearance", "Set assistant instructions", "Let Agent answer routine questions", "Review shopper conversations"],
  },
  setup: {
    title: "No Developer Required",
    lines: ["Bring Growmerce tools to your e-commerce store", "No-code setup", "Get started on your existing storefront"],
    list: true,
    cta: "Get Started",
    href: LINKS.growsearch,
    caps: ["Built for E-commerce", "No-code Shopify setup", "Runs without a dedicated team"],
  },
};

/** The tag on the Agent's reel. */
export const REEL_TAG = "No merchant typing replies.";

/** The Agent's reel: what a shopper asks, what it answers, and what it does. The jacket is the demo catalogue's. */
export const REEL_JACKET = { id: "shell-jacket-navy", name: "Insulated Shell Jacket", price: 129 } as const;
export const ASKS = [
  { said: "Is this jacket OK in the rain?", answer: "Yes. It has light insulation under a waterproof shell." },
  { said: "Any offers on today?", answer: "Free shipping on orders over $100. Here’s the code." },
  { said: "Where’s my order?", answer: "It’s on its way. Here’s the latest." },
  { said: "Great, add the jacket to my cart.", answer: "Done. It’s in your cart." },
] as const;

/** What the Growsearch reel types, one search to a cut. */
export const REEL_QUERIES = ["something warm for a rainy commute", "cofee gear under $50", "skincare under $20", "kava drinks"];

/** What the owner tells the assistant, once; the next cut is the Agent keeping to it. */
export const REEL_RULE = "Keep answers short. Mention free shipping over $100.";
export const REEL_RULE_CHAT = { said: "Does the rain jacket pack small?", answer: "Yes, it packs into its own pocket. Shipping is free over $100." } as const;

/** The first lines of the conversations in the owner's inbox: the same things shoppers say elsewhere on this page. */
export const INBOX = ["Does the rain jacket pack small?", "Do you have this in black?", "Which one is better for running?", "Any offers on today?"];

/** Setting Growsearch up on Shopify, step by step. */
export const REEL_STEPS = ["Install from the Shopify App Store", "Connect your product catalog", "Turn it on in your theme"] as const;

/** Shopify is live; WooCommerce is once its checkout is open (lib/growsearch/woo-sale.ts). */
export const PLATFORMS = [
  { name: "Shopify", logo: "/img/logos/logo-shopify.svg", w: 261, h: 75, href: LINKS.growsearch },
  { name: "WooCommerce", logo: "/img/logos/logo-woocommerce.png", w: 777, h: 158, href: LINKS.woo },
] as const;
