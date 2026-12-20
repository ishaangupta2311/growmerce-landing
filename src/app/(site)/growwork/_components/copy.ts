/* Every word on the Grow Work page, and the project its pictures are of.

   What it claims is what the app does: a project's tasks as a list, a board,
   a calendar or a timeline; goals whose progress is the average of their key
   results; free for up to 15 people, then $99 a month for every 50 more
   (the app's own src/lib/plan.ts). The project, its tasks and its dates are
   made up, and are nobody's. */

export const TOOL = "Grow Work";
/** Recorded with a signup, so Grow Work's can be told apart. The app's own form sends the same. */
export const SOURCE = "growwork-early-access";
export const CTA = "Get early access";

export const HERO = { line: "Free project management for teams of up to 15.", more: "See how it works" };

export type SceneKey = "views" | "goals" | "price";
export const SCENES: Record<SceneKey, { id: string; name: string; line?: string; dark?: boolean }> = {
  views: { id: "scene-views", name: "The project", line: "Pick the one that suits you. The work stays the same." },
  goals: { id: "scene-goals", name: "The goal", line: "Give a goal its key results, and see how far along it is.", dark: true },
  price: { id: "price", name: "The price", line: "Then $99 a month for every 50 more. Every feature included." },
};
export const ORDER: SceneKey[] = ["views", "goals", "price"];
export const sceneNo = (k: SceneKey) => String(ORDER.indexOf(k) + 1).padStart(2, "0");

/** The crew: the plush team, one of them on every task. */
export type Who = "thinker" | "creative" | "designer" | "builder";
export const CREW: Who[] = ["thinker", "creative", "designer", "builder"];

export type Col = 0 | 1 | 2;
export const COLS = ["To do", "Doing", "Done"] as const;

/**
 * The project. March 2027 starts on a Monday, so a date's place on the
 * calendar is plain arithmetic: `from` and `due` are days of that March, and
 * all of them are weekdays.
 */
export type Task = { key: string; title: string; who: Who; col: Col; from: number; due: number };
export const PROJECT = "Spring launch";
export const TASKS: Task[] = [
  { key: "brief", title: "Write the brief", who: "thinker", col: 2, from: 1, due: 3 },
  { key: "photos", title: "Product photos", who: "creative", col: 2, from: 3, due: 9 },
  { key: "homepage", title: "New homepage", who: "designer", col: 1, from: 8, due: 17 },
  { key: "checkout", title: "Fix checkout", who: "builder", col: 1, from: 10, due: 16 },
  { key: "email", title: "Launch email", who: "creative", col: 0, from: 15, due: 19 },
  { key: "live", title: "Go live", who: "thinker", col: 0, from: 22, due: 23 },
];

export const VIEWS = ["List", "Board", "Calendar", "Timeline"] as const;
export type View = (typeof VIEWS)[number];

/** A goal's progress is the average of its key results, as in the app. */
export const GOAL = {
  title: "A strong spring launch",
  due: "Due March 31",
  results: [
    { title: "Products photographed", now: 36, of: 40 },
    { title: "People on the launch list", now: 750, of: 1000 },
    { title: "Store pages rewritten", now: 9, of: 20 },
  ],
};
export const goalPct = () => Math.round((GOAL.results.reduce((sum, r) => sum + r.now / r.of, 0) / GOAL.results.length) * 100);

export const PLAN = { free: 15, pack: 50, price: 99, packs: 4 };
/** Where the price slider stops: the most people each price covers (15 free, then 65, 115…). */
export const STEPS = Array.from({ length: PLAN.packs + 1 }, (_, i) => PLAN.free + i * PLAN.pack);
/** What a team of `people` pays a month, in dollars. */
export const priceFor = (people: number) => Math.max(0, Math.ceil((people - PLAN.free) / PLAN.pack)) * PLAN.price;

export const SIBLING = "The shop assistant shoppers talk to.";
