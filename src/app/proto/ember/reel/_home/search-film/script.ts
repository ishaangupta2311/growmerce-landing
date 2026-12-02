/**
 * The Growsearch problem film, as a script: seven numbered problems, each a
 * few beats long. The player reads this; `Screen` draws what is in the
 * browser for a given chapter and beat.
 *
 * The film only shows what goes wrong in a store without Growsearch. Its
 * results are staged failures; every product is the demo catalogue's.
 */

export type Beat = {
  /** How long the beat holds. */
  ms: number;
  /** The shopper's (or the owner's) reaction line. */
  sub?: string;
  gloss?: string;
  /** Where the pointer rests, as percentages of the browser view (16:10). */
  cursor?: [number, number];
  /** The browser chrome for this beat. */
  url?: string;
  tab?: string;
  /* Two extras the player may use or ignore. */
  /** The same pointer target in the narrow (phone-width) layout. */
  cursorNarrow?: [number, number];
  /** When the line fits best, in ms from the start of the beat (it reacts to something that appears mid-beat). */
  subAt?: number;
};
export type Chapter = { title: string; beats: Beat[] };

/** The store the film is set in. Made up; change it here and the whole film follows. */
export const STORE = {
  name: "Kiln & Kettle",
  domain: "kilnandkettle.shop",
} as const;

const tab = STORE.name;
const at = (path: string) => `${STORE.domain}${path}`;
const search = (q: string) => at(`/search?q=${q.replace(/ /g, "+")}`);

export const CHAPTERS: Chapter[] = [
  {
    title: "The search box doesn’t belong",
    beats: [
      {
        ms: 4600,
        sub: "“Nice shop. What’s that grey box?”",
        cursor: [74, 10],
        cursorNarrow: [40, 14],
        url: at("/"),
        tab,
      },
      {
        ms: 5000,
        sub: "“It looks like another website.”",
        cursor: [74, 10],
        cursorNarrow: [40, 14],
        url: at("/"),
        tab,
      },
    ],
  },
  {
    title: "It doesn’t get how people type",
    beats: [
      {
        ms: 5400,
        sub: "“Nothing? I was one letter off.”",
        subAt: 2700,
        cursor: [74, 10],
        cursorNarrow: [40, 14],
        url: search("cofee gear under $50"),
        tab,
      },
      {
        ms: 5600,
        sub: "“I said under $50.”",
        subAt: 3200,
        cursor: [74, 10],
        cursorNarrow: [40, 14],
        url: search("coffee gear under $50"),
        tab,
      },
      {
        ms: 5600,
        sub: "“I said NOT white.”",
        subAt: 3200,
        cursor: [74, 10],
        cursorNarrow: [40, 14],
        url: search("linen shirt not white"),
        tab,
      },
    ],
  },
  {
    title: "You can’t just say what you want",
    beats: [
      {
        ms: 5600,
        sub: "“Too many words for it.”",
        subAt: 3400,
        cursor: [74, 10],
        cursorNarrow: [40, 14],
        url: search("waterproof jacket for hiking under $100"),
        tab,
      },
      {
        ms: 5200,
        sub: "“Fine. Tick, tick, tick, tick.”",
        cursor: [38, 60],
        cursorNarrow: [74, 53],
        url: at("/collections/all?filter"),
        tab,
      },
      {
        ms: 5200,
        sub: "“A boot. A bag. And $129.”",
        subAt: 1800,
        cursor: [18, 43],
        cursorNarrow: [18, 41],
        url: at("/collections/all?filter=4"),
        tab,
      },
    ],
  },
  {
    title: "You can’t ask it anything",
    beats: [
      {
        ms: 4800,
        sub: "“Maybe the chat can help.”",
        cursor: [95, 78],
        cursorNarrow: [92, 71],
        url: search("jacket"),
        tab,
      },
      {
        ms: 5600,
        sub: "“It can’t even see the jackets.”",
        subAt: 3500,
        cursor: [80, 81],
        cursorNarrow: [50, 76],
        url: search("jacket"),
        tab,
      },
      {
        ms: 5600,
        sub: "“It only knows orders.”",
        subAt: 3300,
        cursor: [80, 81],
        cursorNarrow: [50, 76],
        url: search("jacket"),
        tab,
      },
    ],
  },
  {
    title: "No “Add to cart” in the results",
    beats: [
      {
        ms: 5000,
        sub: "“Mug, beans, tumbler. Quick one.”",
        cursor: [6, 49],
        cursorNarrow: [11, 48],
        url: search("coffee"),
        tab,
      },
      {
        ms: 5000,
        sub: "“Open the page. Add. Go back.”",
        cursor: [72, 55],
        cursorNarrow: [50, 61],
        url: at("/products/stoneware-mug"),
        tab: "Stoneware Mug",
      },
      {
        ms: 5600,
        sub: "“Six page loads for three things.”",
        subAt: 3600,
        cursor: [89, 45],
        cursorNarrow: [80, 60],
        url: search("coffee"),
        tab,
      },
    ],
  },
  {
    title: "It never read your blog",
    beats: [
      {
        ms: 5600,
        sub: "“Best for beginners. Good to know.”",
        subAt: 2200,
        cursor: [56, 58],
        cursorNarrow: [48, 51],
        url: at("/blogs/journal/your-first-pour-over"),
        tab: "Your first pour-over",
      },
      {
        ms: 5400,
        sub: "“But the blog just said…”",
        subAt: 2900,
        cursor: [74, 10],
        cursorNarrow: [40, 14],
        url: search("coffee set for beginners"),
        tab,
      },
      {
        ms: 5600,
        sub: "“It never read the blog.”",
        subAt: 3200,
        cursor: [50, 62],
        cursorNarrow: [50, 62],
        url: search("coffee set for beginners"),
        tab,
      },
    ],
  },
  {
    title: "The owner can’t see any of it",
    beats: [
      {
        ms: 4800,
        sub: "“Sales, orders, visitors. All here.”",
        cursor: [10, 32],
        cursorNarrow: [39, 3],
        url: at("/admin"),
        tab: "Store admin",
      },
      {
        ms: 5200,
        sub: "“But what did they search for?”",
        subAt: 1400,
        cursor: [60, 41],
        cursorNarrow: [50, 38],
        url: at("/admin/reports"),
        tab: "Store admin",
      },
      {
        ms: 5800,
        sub: "“I don’t know what I’m missing.”",
        subAt: 3200,
        cursor: [82, 28],
        cursorNarrow: [50, 45],
        url: at("/admin/reports/search"),
        tab: "Store admin",
      },
    ],
  },
];
