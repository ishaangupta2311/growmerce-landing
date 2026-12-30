/* Every word on the Growmerce Agent page. The claims are the App Store
   listing's (digital-salesman-app/docs/app-store-submission/
   growmerce-agent-listing.md): shoppers tap to talk or type; it finds
   products from a description, answers from the product details and points
   to what it mentions; when asked it adds to the cart and shares current
   offers; signed-in customers can ask about orders; the owner picks its
   name, look and instructions and reads every conversation.

   The shop and its products are the demo catalogue the Growsearch demo uses
   (src/components/proto/catalog.ts). The headlines and lines are the owner's
   content document's (Dec 2026). What the assistant says about a product
   is that product's own blurb and price, nothing more. The offer in the
   owner's settings is the example the listing's own settings slide shows. */

import { PRODUCTS, type Product } from "@/components/proto/catalog";

/** The chat header and pill label. The mascot has no name; the owner gives it one (scene 7). */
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
  line: "It talks with every shopper on your site, in voice or text, at any hour, so nobody on your team has to.",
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

/** The heading over the four steps of the visit. */
export const HOW = "How Growmerce Agent Works";

export type SceneKey = "tap" | "point" | "choice" | "cart" | "numbers" | "tongues" | "yours";

/** The four steps of the visit (`sub` is their bold line), the owner's dashboard, then what makes it the store's own. */
export const SCENES: Record<SceneKey, { id: string; name: string; title: string; sub?: string; line?: string; dark?: boolean }> = {
  tap: { id: "scene-tap", name: "Ask", title: "Ask", sub: "Speak or type what you’re looking for", line: "Just like you talk to a salesperson" },
  point: { id: "scene-point", name: "Discover", title: "Discover", sub: "Get relevant product suggestions", line: "Only from your catalog, so it never sends shoppers somewhere else" },
  choice: { id: "scene-choice", name: "Compare", title: "Compare", sub: "Not sure what to choose?", line: "It explains the difference in plain words and points them to the better fit" },
  cart: { id: "scene-cart", name: "Add To Cart", title: "Add To Cart", sub: "Ask the agent to add to cart", line: "Shoppers say ‘add it’ and keep talking. No tapping, no hunting for the button" },
  numbers: { id: "scene-numbers", name: "Dashboard", title: "Growmerce: AI Shopping Assistant Dashboard", line: "No digging through data. It tells you what changed and what to look at", dark: true },
  tongues: {
    id: "scene-tongues",
    name: "Languages",
    title: "Speaks Every Shopper’s Language",
    line: "A shopper starts in English and switches to Spanish halfway through. Agent switches with them, on the spot. It also mentions your current offers and suggests add-ons, the way a good salesperson would.",
  },
  yours: { id: "scene-yours", name: "Your way", title: "AI Shopping Assistant That Works Your Way", line: "Set its tone, look, and instructions once. It follows them in every conversation. Check the transcripts when you want to, not because you have to." },
};
export const ORDER: SceneKey[] = ["tap", "point", "choice", "cart", "numbers", "tongues", "yours"];

/** The parts of the owner's dashboard, one to a scroll. */
export const DASHBOARD = ["Your Last 30 Days, All in One View", "Know What Needs Fixing Next", "See What Shoppers Are Adding to Cart", "Shown Often. But Why Aren’t They Buying?", "See When Customers Are Most Active"] as const;

/** The conversation that changes language halfway. The product facts, the offer and the add-on are the same demo store's. */
export const ADDON = pick("travel-tumbler-black");
export const TONGUES = {
  en: "I need headphones for the train.",
  enSays: "These block out the noise. 30 hours on a charge.",
  es: "¿Hay alguna oferta hoy?",
  esSays: "Sí, envío gratis en pedidos de más de $100. ¿Añadimos un vaso térmico para el viaje?",
};

/** The price, after the scenes (the plans are in lib/pricing-plans). */
export const PRICE = { id: "price", name: "The price", title: "Hire Your AI Shopping Assistant From $99 A Month", sub: "Less than a week of part-time help, for an assistant that works every day of the month" };

/** Names the settings scene tries out, one per loop: the owner's choice, not the mascot's name. */
export const NAMES = ["Mira", "Otto", "Juno"];
export const LOOKS = [
  { name: "Charcoal", bg: "#18202a" },
  { name: "Plum", bg: "#4a1420" },
  { name: "Forest", bg: "#1f4a3a" },
];
export const INSTRUCTIONS = "Keep answers short and friendly.";

export const END = { title: "Ready to Put Your AI Shopping Assistant to Work?", cta: "Get early access" };

/** A scene's number as the rail shows it ("06"). */
export const sceneNo = (k: SceneKey) => String(ORDER.indexOf(k) + 1).padStart(2, "0");

/**
 * The owner's analytics, as the app's own Home page lays it out
 * (digital-salesman-app app/components/analytics-dashboard.tsx): the summary
 * line and its four facts, conversations per day against the previous
 * period, "Worth doing this week", "Selling through", "Shown a lot, never
 * added", the busiest hours, "Reasons to chat" and, last, "In shoppers' own
 * words". Every label is the app's; the figures are a demo store's month,
 * and the products are the demo catalogue's. Counts are chats, as in the app,
 * and they agree: "Worth doing" is ranked by them, and the price step
 * counts the "Price felt too high" chats (3% of 412) and a few budgets.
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
    { chip: "Price", tone: "grey", title: "Prices", why: "A price or budget came up in 13 chats", action: "Create discount" },
    { chip: "Unanswered", tone: "violet", title: "Shipping and delivery", why: `Asked in 9 chats · ${ASSISTANT} couldn’t answer`, action: "Edit instructions" },
    { chip: "Sold out", tone: "red", title: "Leather Backpack", why: `${ASSISTANT} showed it in 6 chats while it was sold out`, action: "Update stock" },
  ] as { chip: string; tone: "amber" | "violet" | "red" | "grey"; title: string; why: string; trend?: string; action: string }[],
  /** "Selling through": chats it was shown in, chats it was added in after being shown. */
  selling: [
    { product: HEADPHONES, shown: 96, added: 41 },
    { product: EARBUDS, shown: 88, added: 37 },
    { product: pick("speaker-sand"), shown: 54, added: 19 },
  ],
  stuck: [
    { product: pick("wool-coat-camel"), shown: 23 },
    { product: pick("hiking-boot-brown"), shown: 17 },
  ],
  reasons: [
    ["Finding a product", 58],
    ["Questions about a product", 31],
    ["Comparing products", 24],
    ["Price felt too high", 3],
  ] as [string, number][],
  /** The latest conversations, in the shopper's words: the first is the visit above. */
  quotes: [
    { text: ASKS.need, voice: true, when: "Just now", outcome: { tone: "green", text: `Added ${HEADPHONES.name}` } },
    { text: "Do you have this shirt in black?", voice: false, when: "15 min ago", outcome: { tone: "green", text: "Added Linen Shirt" } },
    { text: "Any earbuds I can swim with?", voice: true, when: "1 hr ago", outcome: { tone: "amber", text: "Couldn’t find" } },
  ] as { text: string; voice: boolean; when: string; outcome: { tone: "green" | "amber"; text: string } }[],
};
