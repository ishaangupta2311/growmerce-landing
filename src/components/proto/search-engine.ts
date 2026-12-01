/**
 * A small, honest imitation of what Growsearch does to a query, run entirely
 * in the browser against the demo catalogue.
 *
 * It is not the real model. It is the same behaviour in miniature, so a
 * visitor can type their own sentence and watch the four things the product
 * is sold on happen to it: the sentence is read for price, colour and what is
 * excluded; typos are fixed; something the store does not stock is recovered
 * to the nearest real shelf instead of an empty page; and a follow-up refines
 * the last answer rather than starting again.
 */

import { CATEGORY_LABEL, PRODUCTS, type Product } from "./catalog";

/* ------------------------------------------------------------------------ */
/* Vocabulary                                                               */
/* ------------------------------------------------------------------------ */

const STOPWORDS = new Set(
  (
    "a an the and or for of to in on with my me i im i'm we our your you some something anything " +
    "someone somebody who that this these those is are be it its it's looking look want need get find show " +
    "please good nice great best really very just like loves love likes would could should can do does " +
    "but not no without except any all ones one thing things stuff item items product products " +
    "under below less than over above more cheaper cheap pricier around about between from up " +
    "only also too either instead actually rather sort by price lowest highest first what which " +
    "him her them his hers their mom mum dad friend partner wife husband boyfriend girlfriend kids " +
    "gift gifts present presents dont don't doesnt wont " +
    "sister brother boss mother father son daughter aunt uncle grandma grandpa teacher colleague coworker neighbour neighbor " +
    "most top rated seller sellers popular bestseller bestsellers new newest latest"
  ).split(" "),
);

/* Words that name the same thing a different way. Applied before matching. */
const SYNONYMS: Record<string, string> = {
  tee: "shirt",
  tshirt: "shirt",
  shirts: "shirt",
  blouse: "shirt",
  trainers: "sneakers",
  trainer: "sneakers",
  sneaker: "sneakers",
  kicks: "sneakers",
  shoe: "shoes",
  boot: "boots",
  shades: "sunglasses",
  sunnies: "sunglasses",
  jumper: "sweater",
  jumpers: "sweater",
  sweaters: "sweater",
  pullover: "sweater",
  hoodie: "sweater",
  cozy: "cosy",
  rainy: "rain",
  train: "commute",
  bus: "commute",
  subway: "commute",
  tube: "commute",
  metro: "commute",
  flight: "travel",
  plane: "travel",
  trip: "travel",
  raining: "rain",
  wet: "rain",
  drizzle: "rain",
  waterproofs: "waterproof",
  chilly: "cold",
  freezing: "cold",
  hot: "summer",
  sunny: "sun",
  sunscreen: "spf",
  sunblock: "spf",
  moisturiser: "moisturizer",
  cleanser: "wash",
  facewash: "wash",
  jackets: "jacket",
  coats: "coat",
  mugs: "mug",
  cups: "cup",
  bags: "bag",
  backpacks: "backpack",
  rucksack: "backpack",
  headphone: "headphones",
  earphones: "earbuds",
  speakers: "speaker",
  candles: "candle",
  drinks: "drink",
  beverage: "drink",
  beverages: "drink",
  soda: "sparkling",
  fizzy: "sparkling",
  beans: "beans",
  espresso: "coffee",
  latte: "coffee",
  caffeine: "coffee",
  barista: "coffee",
  commuting: "commute",
  commuter: "commute",
  hiking: "hiking",
  hike: "hiking",
  run: "running",
  runner: "running",
  runners: "running",
  jog: "running",
  jogging: "running",
  skin: "skin",
  skincare: "skincare",
  hats: "hat",
  beanies: "beanie",
  scarves: "scarf",
  blankets: "blanket",
  throw: "blanket",
  vases: "vase",
  sunglass: "sunglasses",
  glasses: "sunglasses",
};

/* What the shopper meant by a word the store has no product for. This is the
   part a language model brings from the outside world; here it is a short
   table, which is exactly what makes "never a dead end" demonstrable. */
const CONCEPTS: Record<string, { tags: string[]; shelf: string }> = {
  kava: { tags: ["calm", "botanical", "relax"], shelf: "calming botanical drinks" },
  kratom: { tags: ["calm", "botanical", "relax"], shelf: "calming botanical drinks" },
  cbd: { tags: ["calm", "relax", "botanical"], shelf: "calming botanical drinks" },
  mocktail: { tags: ["non-alcoholic", "sparkling"], shelf: "non-alcoholic drinks" },
  kombucha: { tags: ["sparkling", "botanical", "drink"], shelf: "botanical seltzers" },
  tea: { tags: ["kettle", "mug"], shelf: "mugs and kettles" },
  matcha: { tags: ["kettle", "mug"], shelf: "mugs and kettles" },
  sandals: { tags: ["sneakers", "running", "casual"], shelf: "breathable summer sneakers" },
  flipflops: { tags: ["sneakers", "running", "casual"], shelf: "breathable summer sneakers" },
  umbrella: { tags: ["rain", "waterproof"], shelf: "rainwear" },
  poncho: { tags: ["rain", "waterproof"], shelf: "rainwear" },
  raincoat: { tags: ["rain", "waterproof", "jacket"], shelf: "rain jackets" },
  parka: { tags: ["warm", "insulated", "jacket"], shelf: "warm jackets" },
  gloves: { tags: ["warm", "wool", "winter"], shelf: "winter knitwear" },
  mittens: { tags: ["warm", "wool", "winter"], shelf: "winter knitwear" },
  perfume: { tags: ["scent"], shelf: "home fragrance" },
  cologne: { tags: ["scent"], shelf: "home fragrance" },
  diffuser: { tags: ["scent", "relax"], shelf: "home fragrance" },
  toner: { tags: ["face", "skin"], shelf: "face care" },
  retinol: { tags: ["face", "night"], shelf: "night care" },
  lipstick: { tags: ["lips"], shelf: "lip care" },
  airpods: { tags: ["earbuds", "wireless"], shelf: "wireless earbuds" },
  suitcase: { tags: ["travel", "weekend"], shelf: "travel bags" },
  luggage: { tags: ["travel", "weekend"], shelf: "travel bags" },
  wallet: { tags: ["leather"], shelf: "leather goods" },
  hoodies: { tags: ["sweater", "cosy"], shelf: "knitwear" },
  yoga: { tags: ["gym", "sport"], shelf: "activewear" },
  gym: { tags: ["gym", "sport"], shelf: "gym gear" },
  wine: { tags: ["non-alcoholic", "sparkling"], shelf: "alcohol-free drinks" },
  beer: { tags: ["non-alcoholic", "sparkling"], shelf: "alcohol-free drinks" },
  picnic: { tags: ["outdoor", "tote"], shelf: "outdoor picks" },
  beach: { tags: ["summer", "sun", "beach"], shelf: "beach essentials" },
  camping: { tags: ["outdoor", "waterproof"], shelf: "outdoor gear" },
  flowers: { tags: ["vase"], shelf: "vases" },
  plant: { tags: ["vase", "decor"], shelf: "home decor" },
};

/* Colour words a shopper uses, mapped to the catalogue's own colour names. */
const COLOUR_FAMILIES: Record<string, string[]> = {
  white: ["white", "cream", "clear"],
  cream: ["cream", "oat", "natural"],
  black: ["black"],
  dark: ["black", "navy", "olive"],
  blue: ["sky blue", "blue", "navy"],
  navy: ["navy"],
  "light blue": ["sky blue"],
  "sky blue": ["sky blue"],
  green: ["sage", "green", "olive"],
  teal: ["sky blue", "sage", "green"],
  turquoise: ["sky blue", "green"],
  sage: ["sage"],
  olive: ["olive"],
  beige: ["sand", "oat", "natural", "camel", "cream"],
  sand: ["sand"],
  neutral: ["sand", "oat", "natural", "cream", "white", "grey"],
  brown: ["brown", "tan", "camel", "tortoise"],
  tan: ["tan", "camel"],
  grey: ["grey", "silver"],
  gray: ["grey", "silver"],
  silver: ["silver"],
  yellow: ["yellow"],
  orange: ["rust", "terracotta", "amber"],
  rust: ["rust"],
  red: ["rust", "pink", "terracotta"],
  pink: ["pink"],
  colourful: ["yellow", "pink", "sky blue", "rust", "sage"],
  bright: ["yellow", "pink", "sky blue"],
};
const COLOUR_WORDS = Object.keys(COLOUR_FAMILIES).sort((a, b) => b.length - a.length);

/* ------------------------------------------------------------------------ */
/* Index                                                                    */
/* ------------------------------------------------------------------------ */

function words(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9-]+/)
    .filter(Boolean);
}

const PLURAL_NOUNS = /(sunglasses|earbuds|headphones|sneakers|shoes|boots|beans|glasses)$/;

function stem(w: string): string {
  if (SYNONYMS[w]) return SYNONYMS[w];
  if (PLURAL_NOUNS.test(w)) return w;
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && w.endsWith("es") && /(sh|ch|ss|x)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss"))
    return w.slice(0, -1);
  return w;
}

type Indexed = {
  product: Product;
  name: Set<string>;
  category: Set<string>;
  tags: Set<string>;
  colour: string;
  blurb: Set<string>;
};

const INDEX: Indexed[] = PRODUCTS.map((p) => ({
  product: p,
  name: new Set(words(p.name).map(stem)),
  category: new Set([stem(p.category), ...words(CATEGORY_LABEL[p.category]).map(stem)]),
  tags: new Set(p.tags.flatMap((t) => words(t)).map(stem)),
  colour: p.colour,
  blurb: new Set(words(p.blurb).map(stem)),
}));

const VOCAB: string[] = Array.from(
  new Set(
    // Not CONCEPTS: a typo must be corrected toward something the store
    // sells, never toward a word it only knows it doesn't ("teal" ≠ "tea").
    INDEX.flatMap((i) => [...i.name, ...i.category, ...i.tags]).concat(COLOUR_WORDS.flatMap((c) => c.split(" "))),
  ),
).filter((w) => w.length > 2);

/** Edit distance with adjacent swaps counted once ("hedpohnes"). */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

function known(w: string): boolean {
  const s = stem(w);
  return VOCAB.includes(s) || VOCAB.includes(w) || STOPWORDS.has(w) || /^\d/.test(w);
}

function correct(w: string): string | null {
  if (w.length < 4 || known(w)) return null;
  const limit = w.length > 6 ? 2 : 1;
  let best: string | null = null;
  let bestD = Infinity;
  for (const v of VOCAB) {
    if (Math.abs(v.length - w.length) > limit) continue;
    if (w.length <= 5 && v[0] !== w[0]) continue;
    const dd = distance(w, v);
    if (dd < bestD) {
      bestD = dd;
      best = v;
    }
  }
  return best && bestD <= limit ? best : null;
}

/* ------------------------------------------------------------------------ */
/* Parsing                                                                  */
/* ------------------------------------------------------------------------ */

export type Sort = "relevance" | "price-asc" | "price-desc" | "popular";

export type Intent = {
  /** The content words: what they want, stemmed. */
  terms: string[];
  /** Words we could not match but understood as a concept. */
  concepts: string[];
  /** Words we could neither match nor understand. */
  unknown: string[];
  includeColours: string[];
  excludeColours: string[];
  /** The colour words as the shopper said them, for the chips. */
  colourSaid: string[];
  notColourSaid: string[];
  /** Product-type words the shopper excluded ("not a jacket"). */
  excludeTerms: string[];
  maxPrice?: number;
  minPrice?: number;
  sort: Sort;
  gift: boolean;
};

export const EMPTY_INTENT: Intent = {
  terms: [],
  concepts: [],
  unknown: [],
  includeColours: [],
  excludeColours: [],
  colourSaid: [],
  notColourSaid: [],
  excludeTerms: [],
  sort: "relevance",
  gift: false,
};

/**
 * One thing the parser understood, tied to the words that said it. The UI
 * finds `phrase` in the query to draw the "x-ray" bracket under it.
 */
export type ReadingKind = "category" | "material" | "intent" | "colour" | "exclude" | "price" | "sort" | "gift" | "fix" | "unstocked";
export type Reading = { phrase: string; kind: ReadingKind; label: string; value: string };

type Parsed = { intent: Intent; corrections: Array<[string, string]>; readings: Reading[] };

const MATERIALS = new Set(["linen", "wool", "merino", "leather", "cotton", "canvas", "ceramic", "stoneware", "glass", "steel", "soy", "terracotta", "waxed"]);
/* Nouns that name a kind of product, as opposed to what it is for. */
const CATEGORY_WORDS = new Set(
  [
    ...INDEX.flatMap((i) => [...i.category]),
    ..."shirt jacket coat beanie hat scarf sweater mug cup tumbler kettle grinder beans coffee cleanser wash serum cream moisturizer balm spf sunscreen seltzer tonic drink brew shoes sneakers boots headphones earbuds speaker candle blanket vase tote bag backpack duffel sunglasses cap skincare".split(" "),
  ].map(stem),
);

const NUM = String.raw`\$?\s*(\d+(?:\.\d+)?)\s*(?:dollars|usd|bucks)?`;

function parse(raw: string): Parsed {
  // Thousands separators and decimal points survive; other punctuation goes.
  let q = ` ${raw
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/[!?;]|,|\.(?!\d)/g, " ")
    .replace(/\bnon[\s-]+alcoholic\b/g, "non-alcoholic")} `;
  const intent: Intent = { ...EMPTY_INTENT, terms: [], concepts: [], unknown: [], includeColours: [], excludeColours: [], colourSaid: [], notColourSaid: [], excludeTerms: [] };
  const corrections: Array<[string, string]> = [];
  const readings: Reading[] = [];
  const priceReading = (phrase: string, label: string, value: string) =>
    readings.push({ phrase: phrase.trim(), kind: "price", label, value });

  // Price ranges first, so their numbers are not read as anything else.
  const range = q.match(new RegExp(String.raw`(?:between|from)\s+${NUM}\s+(?:and|to|-)\s+${NUM}`)) ?? q.match(/\$\s*(\d+(?:\.\d+)?)\s*(?:-|to)\s*\$?\s*(\d+(?:\.\d+)?)/);
  if (range) {
    intent.minPrice = Number(range[1]);
    intent.maxPrice = Number(range[2]);
    priceReading(range[0], "PRICE", `$${range[1]}–$${range[2]}`);
    q = q.replace(range[0], " ");
  }
  const negMax = q.match(new RegExp(String.raw`(?:not|nothing|no)\s+(?:over|above|more than|higher than|pricier than)\s*${NUM}`));
  if (negMax) {
    intent.maxPrice = Number(negMax[1]);
    priceReading(negMax[0], "PRICE", `≤ $${negMax[1]}`);
    q = q.replace(negMax[0], " ");
  }
  const max = q.match(new RegExp(String.raw`(?:under|below|less than|cheaper than|no more than|max|maximum|up to|within|<)\s*${NUM}`));
  if (max) {
    intent.maxPrice = Number(max[1]);
    priceReading(max[0], "PRICE", `≤ $${max[1]}`);
    q = q.replace(max[0], " ");
  }
  const min = q.match(new RegExp(String.raw`(?:over|above|more than|at least|min|minimum|>)\s*${NUM}`));
  if (min) {
    intent.minPrice = Number(min[1]);
    priceReading(min[0], "PRICE", `≥ $${min[1]}`);
    q = q.replace(min[0], " ");
  }
  const around = q.match(new RegExp(String.raw`(?:around|about|roughly|~)\s*${NUM}`));
  if (around) {
    const n = Number(around[1]);
    intent.minPrice = Math.round(n * 0.7);
    intent.maxPrice = Math.round(n * 1.3);
    priceReading(around[0], "PRICE", `≈ $${n}`);
    q = q.replace(around[0], " ");
  }
  const bare = q.match(/\$\s*(\d+)/);
  if (bare && intent.maxPrice === undefined) {
    intent.maxPrice = Number(bare[1]);
    priceReading(bare[0], "PRICE", `≤ $${bare[1]}`);
    q = q.replace(bare[0], " ");
  }

  // Sorting and budget words.
  const sortWords: Array<[RegExp, Sort, string]> = [
    [/\b(cheapest|lowest price|low to high|budget|affordable|inexpensive|cheap)\b/, "price-asc", "cheapest first"],
    [/\b(priciest|most expensive|high to low|premium|luxury|fancy)\b/, "price-desc", "priciest first"],
    [/\b(popular|bestsell\w*|best sell\w*|top rated|favourite|favorite)\b/, "popular", "bestsellers first"],
  ];
  for (const [re, sort, value] of sortWords) {
    const hit = q.match(re);
    if (hit) {
      intent.sort = sort;
      readings.push({ phrase: hit[0], kind: "sort", label: "SORT", value });
    }
  }
  const gift = q.match(/\b(gift|gifts|present|presents|birthday|christmas|anniversary|for (?:my|a) (?:mom|mum|dad|friend|partner|wife|husband|boyfriend|girlfriend|sister|brother|boss))\b/);
  if (gift) {
    intent.gift = true;
    readings.push({ phrase: gift[0], kind: "gift", label: "OCCASION", value: "gift" });
  }

  // Negations: "not white", "but not white", "no black", "anything but navy",
  // "without a hood", "except jackets".
  const neg = /(?:\bnot\b|\bno\b|\bwithout\b|\bexcept\b|\banything but\b|\bnothing\b|\bavoid\b|\bhate\b|\bdont want\b)\s+(?:a |an |the |in |any )?([a-z ]+?)(?=\s(?:and|but|under|over|below|above|for|with|in)\b|\s*$)/g;
  let m: RegExpExecArray | null;
  const negatedChunks: string[] = [];
  while ((m = neg.exec(q))) {
    negatedChunks.push(m[1].trim());
    readings.push({ phrase: m[0].trim(), kind: "exclude", label: "NOT", value: m[1].trim() });
  }
  for (const chunk of negatedChunks) {
    let rest = ` ${chunk} `;
    for (const c of COLOUR_WORDS) {
      if (rest.includes(` ${c} `)) {
        intent.excludeColours.push(...COLOUR_FAMILIES[c]);
        intent.notColourSaid.push(c);
        rest = rest.replace(` ${c} `, " ");
      }
    }
    for (const w of words(rest)) if (!STOPWORDS.has(w) && w !== "alcoholic") intent.excludeTerms.push(stem(w));
    q = q.replace(chunk, " ");
  }

  // Colours that are asked for.
  for (const c of COLOUR_WORDS) {
    const re = new RegExp(`\\b${c}\\b`);
    // "night cream" and "dark roast" name products, not colours.
    if (c === "cream" && /\b(face|night|eye|hand|body|day|repair|moisturi[sz]ing|sun|overnight)\s+cream\b/.test(q)) continue;
    if (c === "dark" && /\bdark\s+(roast|chocolate)\b/.test(q)) continue;
    if (re.test(q)) {
      intent.includeColours.push(...COLOUR_FAMILIES[c]);
      intent.colourSaid.push(c);
      readings.push({ phrase: c, kind: "colour", label: "COLOUR", value: c });
      q = q.replace(re, " ");
    }
  }

  // Content words, with typo correction.
  for (const w0 of words(q)) {
    if (STOPWORDS.has(w0) || /^\d/.test(w0) || w0.length < 2) continue;
    let w = w0;
    if (!known(w) && !CONCEPTS[w]) {
      const fixed = correct(w);
      if (fixed) {
        corrections.push([w, fixed]);
        w = fixed;
      }
    }
    const s = stem(w);
    const fixed = w !== w0;
    // A corrected typo was aiming at something stocked, so it is never
    // re-read as an unstocked concept.
    if (!fixed && (CONCEPTS[w] || CONCEPTS[s])) {
      const c = CONCEPTS[w] ? w : s;
      intent.concepts.push(c);
      readings.push({ phrase: w0, kind: "unstocked", label: "NOT STOCKED", value: `→ ${CONCEPTS[c].shelf}` });
    } else if (VOCAB.includes(s) || VOCAB.includes(w)) {
      intent.terms.push(s);
      if (fixed) readings.push({ phrase: w0, kind: "fix", label: "FIXED", value: `→ ${w}` });
      else if (MATERIALS.has(s)) readings.push({ phrase: w0, kind: "material", label: "MATERIAL", value: s });
      else if (CATEGORY_WORDS.has(s)) readings.push({ phrase: w0, kind: "category", label: "PRODUCT", value: s });
      else readings.push({ phrase: w0, kind: "intent", label: "INTENT", value: s });
    } else intent.unknown.push(w);
  }

  intent.includeColours = Array.from(new Set(intent.includeColours));
  intent.excludeColours = Array.from(new Set(intent.excludeColours));
  return { intent, corrections, readings };
}

/**
 * Split a query into plain runs and the runs a reading came from, in order,
 * so a UI can draw brackets under exactly the words that were understood.
 */
export function locateReadings(query: string, readings: Reading[]): Array<{ text: string; reading?: Reading }> {
  // The parser drops apostrophes ("don't" → "dont"), so search a copy
  // without them and map each hit back to the original string.
  const map: number[] = [];
  let lower = "";
  for (let i = 0; i < query.length; i++) {
    if (query[i] === "'" || query[i] === "’") continue;
    map.push(i);
    lower += query[i].toLowerCase();
  }
  map.push(query.length);
  const hits: Array<{ start: number; end: number; reading: Reading }> = [];
  for (const r of readings) {
    const needle = r.phrase.toLowerCase();
    let from = 0;
    while (from <= lower.length) {
      const at = lower.indexOf(needle, from);
      if (at < 0) break;
      const end = at + needle.length;
      const before = at === 0 || !/[a-z0-9]/.test(lower[at - 1]);
      const after = end >= lower.length || !/[a-z0-9]/.test(lower[end]);
      if (before && after && !hits.some((h) => at < h.end && end > h.start)) {
        hits.push({ start: at, end, reading: r });
        break;
      }
      from = at + 1;
    }
  }
  for (const h of hits) {
    h.start = map[h.start];
    h.end = map[h.end - 1] + 1;
  }
  hits.sort((a, b) => a.start - b.start);
  const out: Array<{ text: string; reading?: Reading }> = [];
  let pos = 0;
  for (const h of hits) {
    if (h.start > pos) out.push({ text: query.slice(pos, h.start) });
    out.push({ text: query.slice(h.start, h.end), reading: h.reading });
    pos = h.end;
  }
  if (pos < query.length) out.push({ text: query.slice(pos) });
  return out;
}

/* ------------------------------------------------------------------------ */
/* Ranking                                                                  */
/* ------------------------------------------------------------------------ */

function termScore(i: Indexed, t: string): number {
  if (i.name.has(t)) return 3;
  if (i.category.has(t)) return 3;
  if (i.tags.has(t)) return 2;
  if (i.blurb.has(t)) return 1;
  return 0;
}

function rank(intent: Intent, conceptTags: string[]): Indexed[] {
  const terms = [...intent.terms, ...conceptTags.map(stem)];
  let pool = INDEX;

  if (terms.length) {
    const scored = pool
      .map((i) => {
        let s = terms.reduce((acc, t) => acc + termScore(i, t), 0);
        if (intent.gift && i.tags.has("gift")) s += 1.5;
        if (i.product.bestseller) s += 0.25;
        return { i, s };
      })
      .filter((x) => x.s > 0);
    const top = Math.max(0, ...scored.map((x) => x.s));
    pool = scored
      .filter((x) => x.s >= top * 0.6)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.i);
  } else if (intent.gift) {
    pool = pool.filter((i) => i.tags.has("gift"));
  } else if (
    !intent.includeColours.length &&
    !intent.excludeColours.length &&
    !intent.excludeTerms.length &&
    intent.maxPrice === undefined &&
    intent.minPrice === undefined &&
    intent.sort === "relevance"
  ) {
    pool = [];
  }

  return pool.filter((i) => {
    const p = i.product;
    if (intent.maxPrice !== undefined && p.price > intent.maxPrice) return false;
    if (intent.minPrice !== undefined && p.price < intent.minPrice) return false;
    if (intent.includeColours.length && !intent.includeColours.includes(p.colour)) return false;
    if (intent.excludeColours.includes(p.colour)) return false;
    if (intent.excludeTerms.some((t) => i.name.has(t) || i.category.has(t) || i.tags.has(t))) return false;
    return true;
  });
}

function sortResults(list: Product[], sort: Sort): Product[] {
  const out = [...list];
  if (sort === "price-asc") out.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") out.sort((a, b) => b.price - a.price);
  if (sort === "popular") out.sort((a, b) => Number(!!b.bestseller) - Number(!!a.bestseller));
  return out;
}

/* ------------------------------------------------------------------------ */
/* Public API                                                               */
/* ------------------------------------------------------------------------ */

export type Chip = { label: string; kind: "topic" | "colour" | "exclude" | "price" | "sort" | "fix" | "concept" };

export type SearchOutcome = {
  query: string;
  intent: Intent;
  products: Product[];
  chips: Chip[];
  /** What the assistant line says above the results. */
  message: string;
  /** What was understood, tied to the words that said it (for the x-ray). */
  readings: Reading[];
  /** Set when a typo was fixed. */
  correctedQuery?: string;
  /** Set when the exact thing was not stocked and a nearby shelf was offered. */
  recovery?: { asked: string; offered: string };
  /** True when the literal request found nothing; logged for the merchant. */
  zeroResult: boolean;
  /** How the speed story is told: native results, then AI on top. */
  timings: { nativeMs: number; aiMs: number };
};

const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

function chipsFor(intent: Intent, corrections: Array<[string, string]>): Chip[] {
  const chips: Chip[] = [];
  const topic = intent.terms.filter((t) => !["gift"].includes(t)).join(" ");
  if (topic) chips.push({ label: topic, kind: "topic" });
  for (const c of intent.concepts) chips.push({ label: `${c} → ${CONCEPTS[c].shelf}`, kind: "concept" });
  if (intent.gift) chips.push({ label: "gift", kind: "topic" });
  const said = (list: string[]) => Array.from(new Set(list)).join(" or ");
  if (intent.colourSaid.length) chips.push({ label: said(intent.colourSaid), kind: "colour" });
  if (intent.notColourSaid.length) chips.push({ label: `not ${said(intent.notColourSaid)}`, kind: "exclude" });
  for (const t of intent.excludeTerms) chips.push({ label: `no ${t}`, kind: "exclude" });
  if (intent.minPrice !== undefined && intent.maxPrice !== undefined) chips.push({ label: `${money(intent.minPrice)}–${money(intent.maxPrice)}`, kind: "price" });
  else if (intent.maxPrice !== undefined) chips.push({ label: `under ${money(intent.maxPrice)}`, kind: "price" });
  else if (intent.minPrice !== undefined) chips.push({ label: `over ${money(intent.minPrice)}`, kind: "price" });
  if (intent.sort === "price-asc") chips.push({ label: "cheapest first", kind: "sort" });
  if (intent.sort === "price-desc") chips.push({ label: "priciest first", kind: "sort" });
  if (intent.sort === "popular") chips.push({ label: "bestsellers first", kind: "sort" });
  for (const [from, to] of corrections) chips.push({ label: `${from} → ${to}`, kind: "fix" });
  return chips;
}

function describe(intent: Intent, products: Product[]): string {
  const n = products.length;
  const parts: string[] = [];
  if (intent.notColourSaid.length) parts.push(`none in ${intent.notColourSaid.join(" or ")}`);
  if (intent.maxPrice !== undefined) parts.push(`all under ${money(intent.maxPrice)}`);
  if (intent.minPrice !== undefined && intent.maxPrice === undefined) parts.push(`all over ${money(intent.minPrice)}`);
  const what = n === 1 ? "1 match" : `${n} matches`;
  return parts.length ? `${what}, ${parts.join(", ")}.` : `${what}.`;
}

/**
 * Run a fresh search.
 */
export function search(query: string): SearchOutcome {
  const started = performance.now();
  const { intent, corrections, readings } = parse(query);
  return finish(query, intent, corrections, readings, started);
}

/**
 * Apply a follow-up to the last search, the way the assistant does: a
 * modifier ("only under $20", "in black", "cheapest first") narrows what is
 * on screen; a new subject ("show me sunglasses instead") replaces it.
 */
export function refine(previous: SearchOutcome, followUp: string): SearchOutcome {
  const started = performance.now();
  const { intent: next, corrections, readings } = parse(followUp);
  const f = followUp.toLowerCase();
  const replaces = /\b(instead|actually|rather|switch|how about|what about)\b/.test(f) || /^show me\b/.test(f.trim());
  const hasSubject = next.terms.length > 0 || next.concepts.length > 0;

  let merged: Intent;
  if (hasSubject && (replaces || !previous.intent.terms.length)) {
    merged = { ...next };
  } else {
    const p = previous.intent;
    merged = {
      terms: hasSubject ? Array.from(new Set([...p.terms, ...next.terms])) : p.terms,
      concepts: Array.from(new Set([...p.concepts, ...next.concepts])),
      unknown: next.unknown,
      includeColours: next.includeColours.length ? next.includeColours : p.includeColours,
      excludeColours: Array.from(new Set([...p.excludeColours, ...next.excludeColours])),
      colourSaid: next.colourSaid.length ? next.colourSaid : p.colourSaid,
      notColourSaid: Array.from(new Set([...p.notColourSaid, ...next.notColourSaid])),
      excludeTerms: Array.from(new Set([...p.excludeTerms, ...next.excludeTerms])),
      maxPrice: next.maxPrice ?? p.maxPrice,
      minPrice: next.minPrice ?? p.minPrice,
      sort: next.sort !== "relevance" ? next.sort : p.sort,
      gift: p.gift || next.gift,
    };
    if (/\b(cheaper|less expensive|lower price)\b/.test(f) && next.maxPrice === undefined && previous.products.length) {
      const prices = previous.products.map((x) => x.price).sort((a, b) => a - b);
      merged.maxPrice = Math.max(prices[0], prices[Math.floor((prices.length - 1) / 2)] - 1);
      merged.sort = "price-asc";
    }
  }
  return finish(followUp, merged, corrections, readings, started);
}

function finish(query: string, intent: Intent, corrections: Array<[string, string]>, readings: Reading[], started: number): SearchOutcome {
  const conceptTags = intent.concepts.flatMap((c) => CONCEPTS[c].tags);
  let products = sortResults(
    rank(intent, conceptTags).map((i) => i.product),
    intent.sort,
  );

  const correctedQuery = corrections.length
    ? corrections.reduce((s, [from, to]) => s.replace(new RegExp(`\\b${from}\\b`, "i"), to), query)
    : undefined;

  let message = describe(intent, products);
  let recovery: SearchOutcome["recovery"];
  // The literal ask found nothing in the store: an unstocked thing that was
  // understood, or an unknown word with nothing else to go on.
  // Only a subject the store could not answer counts as demand: sorting,
  // gifting and filtering on their own are answered, not missed.
  const answeredWithoutSubject =
    intent.gift || intent.sort !== "relevance" || intent.includeColours.length > 0 || intent.maxPrice !== undefined || intent.minPrice !== undefined;
  let zeroResult = intent.concepts.length > 0 || (intent.unknown.length > 0 && intent.terms.length === 0 && !answeredWithoutSubject);

  if (intent.concepts.length) {
    const c = intent.concepts[0];
    recovery = { asked: c, offered: CONCEPTS[c].shelf };
    message = products.length
      ? `We don't stock ${c}. Closest thing on the shelf: ${CONCEPTS[c].shelf}.`
      : `We don't stock ${c}, and nothing close fits those filters.`;
  }

  if (!products.length) {
    zeroResult = true;
    // Relax the filters one at a time before giving up on the subject.
    const relaxed = rank({ ...intent, maxPrice: undefined, minPrice: undefined, includeColours: [] }, conceptTags).map((i) => i.product);
    if (relaxed.length && (intent.terms.length || intent.concepts.length)) {
      products = sortResults(relaxed, "price-asc").slice(0, 6);
      const what = intent.maxPrice !== undefined ? `under ${money(intent.maxPrice)}` : "in that colour";
      message = `Nothing ${what}, so here are the closest — cheapest first.`;
      recovery = recovery ?? { asked: query.trim(), offered: "closest prices" };
    } else {
      products = PRODUCTS.filter((p) => p.bestseller);
      const asked = intent.unknown.join(" ") || query.trim();
      message = `No “${asked}” in this store yet. It's logged for the merchant; meanwhile, here are the bestsellers.`;
      recovery = { asked, offered: "bestsellers" };
    }
  }

  if (correctedQuery && !recovery) message = `Showing results for “${correctedQuery.trim()}”. ${message}`;

  const elapsed = performance.now() - started;
  return {
    query,
    intent,
    products,
    chips: chipsFor(intent, corrections),
    readings,
    message,
    correctedQuery,
    recovery,
    zeroResult,
    timings: { nativeMs: Math.max(8, Math.round(elapsed + 9)), aiMs: 140 + Math.round(products.length * 6 + query.length * 2) },
  };
}

/**
 * Whether a line typed after a search reads as a refinement of it ("only
 * under $20", "in black", "show me sunglasses instead") rather than a new
 * search ("under $30 gift for dad" names a new subject, so it is new).
 */
export function looksLikeFollowUp(text: string): boolean {
  const t = text.trim().toLowerCase();
  if (/^(only|just|show me|what about|how about|instead|actually|cheaper|cheapest|sort|priciest|more expensive|less expensive)\b/.test(t)) return true;
  if (/\b(instead|either|as well)\b/.test(t)) return true;
  const { intent } = parse(t);
  return intent.terms.length === 0 && intent.concepts.length === 0 && !intent.gift;
}

/** Queries that show the product off, in the order a demo would try them. */
export const SAMPLE_QUERIES = [
  "linen shirt but not white",
  "gift for someone who loves coffee",
  "something warm for a rainy commute",
  "skincare under $20",
  "kava drinks",
  "hedphones for the train",
  "running shoes not black under $100",
];

export const SAMPLE_FOLLOW_UPS = ["only under $30", "in black", "cheapest first", "show me sunglasses instead"];
