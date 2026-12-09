/* Every word on the Growmerce Agent page. The claims are the App Store
   listing's (digital-salesman-app/docs/app-store-submission/
   growmerce-agent-listing.md): shoppers tap to talk or type; it finds
   products from a description, answers from the product details and points
   to what it mentions; when asked it adds to the cart and shares current
   offers; signed-in customers can ask about orders; the owner picks its
   name, look and instructions and reads every conversation.

   The shop and its products are the demo catalogue the Growsearch demo uses
   (src/components/proto/catalog.ts). What the assistant says about a product
   is that product's own blurb and price, nothing more. The offer in the
   owner's settings is the example the listing's own settings slide shows. */

import { PRODUCTS, type Product } from "@/components/proto/catalog";

/** The chat header and pill label. The mascot has no name; the owner gives it one (scene 6). */
export const ASSISTANT = "Shop assistant";

const pick = (id: string): Product => {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) throw new Error(`No demo product "${id}"`);
  return p;
};

/** The two the visit is about. */
export const HEADPHONES = pick("headphones-black");
export const EARBUDS = pick("earbuds-white");

/** The shop's shelf, in page order. */
export const SHELF: Product[] = [HEADPHONES, pick("speaker-sand"), EARBUDS, pick("leather-backpack-tan"), pick("travel-tumbler-black"), pick("sunglasses-tortoise")];

export const HERO = {
  line: "Growmerce Agent is that someone.",
  cta: "See Growmerce Agent",
};

/** What the shopper says to the phone in the title shot (all three are on the Agent's App Store slides). */
export const HERO_ASKS = ["Do you have this in black?", "Which one is better for running?", "Add it to my cart."];
/** The glass card beside the phone: what the assistant does with each of those asks, in the same order. */
export const CAN = ["Answers questions", "Helps them choose", "Adds to cart"];

/** What the shopper says, in order. */
export const ASKS = {
  need: "I need headphones for the train.",
  which: "Which is better on a loud train?",
  add: "Add the headphones to my cart.",
};

/** What the assistant answers. Facts are the catalogue's blurbs and prices. */
export const SAYS = {
  first: "These block out the noise. 30 hours on a charge.",
  second: `Or these earbuds: sweat resistant, and $${EARBUDS.price}.`,
  both: "Want me to compare them?",
  verdict: `On a loud train, the headphones cut the noise. The earbuds cost $${HEADPHONES.price - EARBUDS.price} less.`,
};

/** Two plain facts each, from the blurbs ("30-hour battery, adaptive ANC." and "Sweat resistant, 8 h + case."). */
export const COMPARE: { product: Product; facts: [string, string] }[] = [
  { product: HEADPHONES, facts: ["Blocks out noise", "30-hour battery"] },
  { product: EARBUDS, facts: ["Sweat resistant", "8 hours, plus the case"] },
];

/** The listing's own example offer (settings slide, "Current offers"). */
export const OFFER = { code: "FREESHIPPING", big: "Free shipping", small: "on orders over $100" };

export type SceneKey = "tap" | "point" | "choice" | "cart" | "read" | "numbers" | "yours";

export const SCENES: Record<SceneKey, { id: string; name: string; title: string; line?: string; dark?: boolean }> = {
  tap: { id: "scene-tap", name: "The tap", title: "One tap. Then they just ask.", line: "Out loud, or typed." },
  point: { id: "scene-point", name: "The answer", title: "It points to the right ones.", line: "Right there on the page." },
  choice: { id: "scene-choice", name: "The choice", title: "Stuck between two? It explains.", line: "In plain words, from your product details." },
  cart: { id: "scene-cart", name: "The cart", title: "They say “add it”. It’s added." },
  read: { id: "scene-read", name: "Your side", title: "You read every conversation.", dark: true },
  /* The listing's fifth feature: "See what shoppers asked for and what they added to their carts". */
  numbers: { id: "scene-numbers", name: "The numbers", title: "See what they asked for, and what they added.", dark: true },
  yours: { id: "scene-yours", name: "Make it yours", title: "Its name. Its look. Your rules." },
};
export const ORDER: SceneKey[] = ["tap", "point", "choice", "cart", "read", "numbers", "yours"];

/** The price, after the scenes (the plans are in lib/pricing-plans). The line is the listing's own. */
export const PRICE = { id: "price", name: "The price", title: "Choose the plan that best fits your business." };

/** What follows a scene, numbered as the rail numbers it: the next scene, or after the last one the price. */
export function nextOf(k: SceneKey): { id: string; n: string; name: string } {
  const i = ORDER.indexOf(k) + 1;
  const next = ORDER[i];
  const n = String(i + 1).padStart(2, "0");
  return next ? { id: SCENES[next].id, n, name: SCENES[next].name } : { id: PRICE.id, n, name: PRICE.name };
}

/** The owner's list. The first row is the visit above; the rest are the kinds of question the listing shows, with no invented people. */
export const CONVERSATIONS: { q: string; how: "Voice" | "Typed"; when: string }[] = [
  { q: "Headphones for the train", how: "Voice", when: "Just now" },
  { q: "Do you have this shirt in black?", how: "Typed", when: "15 min ago" },
  { q: "Any offers right now?", how: "Voice", when: "1 hr ago" },
  { q: "Where is my order?", how: "Typed", when: "Yesterday" },
];

/** The first row, opened: the visit, as the owner reads it. */
export const TRANSCRIPT: { who: "Shopper" | "Assistant"; text: string; note?: string }[] = [
  { who: "Shopper", text: ASKS.need },
  { who: "Assistant", text: SAYS.first, note: "Pointed to 2 products" },
  { who: "Shopper", text: ASKS.which },
  { who: "Assistant", text: SAYS.verdict },
  { who: "Shopper", text: ASKS.add },
  { who: "Assistant", text: "Done. It’s in your cart.", note: "Added to cart" },
];

/** Names the settings scene tries out, one per loop: the owner's choice, not the mascot's name. */
export const NAMES = ["Mira", "Otto", "Juno"];
export const LOOKS = [
  { name: "Charcoal", bg: "#18202a" },
  { name: "Plum", bg: "#4a1420" },
  { name: "Forest", bg: "#1f4a3a" },
];
export const INSTRUCTIONS = "Keep answers short and friendly.";

export const END = { title: "Want it on your store?", cta: "Get early access" };

/** A scene's number as the rail shows it ("06"). */
export const sceneNo = (k: SceneKey) => String(ORDER.indexOf(k) + 1).padStart(2, "0");

/**
 * The owner's analytics, as the app's own Home page lays it out
 * (digital-salesman-app app/components/analytics-dashboard.tsx): the summary
 * line and its four facts, conversations per day against the previous
 * period, "Worth doing this week" and "Reasons to chat". Every label is the
 * app's; the figures are a demo store's month. A thing a shopper asked for
 * that the shop does not sell is the app's "Couldn't find" card.
 */
export const NUMBERS = {
  days: 30,
  conversations: "412 conversations",
  time: "19 hours",
  value: "$18,240",
  facts: [
    ["268", "items added to carts"],
    ["38%", "of conversations ended with something in the cart"],
    ["2m 46s", "average conversation"],
    ["61%", "of conversations were by voice"],
  ] as [string, string][],
  change: "24% vs previous 30 days",
  worth: [
    { chip: "Couldn’t find", tone: "amber", title: "Earbuds for swimming", why: `Asked in 14 chats · ${ASSISTANT} found no match`, trend: "▲ 5 this week", action: "Search products" },
    { chip: "Unanswered", tone: "violet", title: "Shipping and delivery", why: `Asked in 9 chats · ${ASSISTANT} couldn’t answer`, action: "Edit instructions" },
    { chip: "Sold out", tone: "red", title: "Leather Backpack", why: `${ASSISTANT} showed it in 6 chats while it was sold out`, action: "Update stock" },
  ] as { chip: string; tone: "amber" | "violet" | "red"; title: string; why: string; trend?: string; action: string }[],
  reasons: [
    ["Finding a product", 58],
    ["Questions about a product", 31],
    ["Comparing products", 24],
    ["Price felt too high", 7],
  ] as [string, number][],
};
