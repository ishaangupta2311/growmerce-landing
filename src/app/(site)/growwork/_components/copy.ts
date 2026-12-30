/* Every word on the Grow Work page (the headings and lines are the owner's
   document's, Dec 2026; its questions are in lib/faqs.ts), and the project its pictures are of.

   What it claims is what the app does: a project's tasks as a list, a board,
   a calendar or a timeline; goals whose progress is the average of their key
   results; free for up to 15 people, then $99 a month for every 50 more
   (the app's own src/lib/plan.ts). The labels are the app's too: its
   statuses, its priorities, its sidebar. The project, its people, its tasks
   and its dates are made up, and are nobody's. */

export const TOOL = "Grow Work";
/** Recorded with a signup, so Grow Work's can be told apart. The app's own form sends the same. */
export const SOURCE = "growwork-early-access";
export const CTA = "Get early access";

export const HERO = {
  eyebrow: "A better way to run your team’s work",
  title: "Project Management Made Simple for Every Team",
  line: "Grow Work brings tasks, deadlines, and projects into one place, making it easier to manage workflows and track progress.",
  free: "Free for up to 15 people.",
  more: "See pricing",
};

/** Over the working app. */
export const SPACE = { eyebrow: "One workspace", title: "Keep Work Moving Without Losing Track", line: "Keep every task, deadline, and project milestone in view." };

export type Who = "maya" | "arjun" | "jo" | "lena";
export const PEOPLE: Record<Who, string> = { maya: "Maya", arjun: "Arjun", jo: "Jo", lena: "Lena" };
export const CREW = Object.keys(PEOPLE) as Who[];

export type Status = "todo" | "doing" | "review" | "done";
export const STATUSES: Status[] = ["todo", "doing", "review", "done"];
export const STATUS: Record<Status, string> = { todo: "To do", doing: "In progress", review: "In review", done: "Done" };

export type Priority = "urgent" | "high" | "medium" | "low";
export const PRIORITY: Record<Priority, string> = { urgent: "Urgent", high: "High", medium: "Medium", low: "Low" };

/**
 * The project. March 2027 starts on a Monday, so a date's place on the
 * calendar is plain arithmetic: `from` and `due` are days of that March, and
 * every `due` is a weekday.
 */
export type Task = { key: string; title: string; section: string; who: Who; status: Status; priority: Priority; from: number; due: number };
export const PROJECT = "Spring launch";
export const TODAY = 10;
export const SECTIONS = ["Plan", "Build", "Launch"];
export const TASKS: Task[] = [
  { key: "brief", title: "Write the launch brief", section: "Plan", who: "maya", status: "done", priority: "high", from: 1, due: 3 },
  { key: "budget", title: "Agree the budget", section: "Plan", who: "arjun", status: "done", priority: "medium", from: 2, due: 5 },
  { key: "photos", title: "Product photos", section: "Build", who: "jo", status: "done", priority: "medium", from: 3, due: 9 },
  { key: "homepage", title: "New homepage", section: "Build", who: "lena", status: "doing", priority: "high", from: 8, due: 17 },
  { key: "checkout", title: "Fix mobile checkout", section: "Build", who: "arjun", status: "doing", priority: "urgent", from: 10, due: 16 },
  { key: "pages", title: "Rewrite product pages", section: "Build", who: "maya", status: "review", priority: "medium", from: 11, due: 18 },
  { key: "email", title: "Launch email", section: "Launch", who: "jo", status: "todo", priority: "medium", from: 15, due: 19 },
  { key: "live", title: "Go live", section: "Launch", who: "maya", status: "todo", priority: "high", from: 22, due: 23 },
];

export const VIEWS = ["List", "Board", "Calendar", "Timeline"] as const;
export type View = (typeof VIEWS)[number];
export const VIEW_LINE: Record<View, string> = {
  List: "All tasks, owners, deadlines, and priorities in one place.",
  Board: "Move tasks along as your team gets things done.",
  Calendar: "See what’s due and when, all in one calendar.",
  Timeline: "Plan schedules, track progress, and spot overlapping tasks.",
};

/** A goal's progress is the average of its key results, as in the app. */
export const GOAL = {
  title: "A strong spring launch",
  owner: "maya" as Who,
  meta: ["Company-wide", "Q1 2027", "Due Mar 31"],
  results: [
    { title: "Products photographed", now: 36, of: 40 },
    { title: "People on the launch list", now: 750, of: 1000 },
    { title: "Store pages rewritten", now: 9, of: 20 },
  ],
};
export const pct = (now: number, of: number) => Math.min(100, Math.round((now / of) * 100));
export function goalPct(values: number[]) {
  const total = GOAL.results.reduce((sum, r, i) => sum + values[i] / r.of, 0);
  return Math.round((total / GOAL.results.length) * 100);
}

export const PLAN = { free: 15, pack: 50, price: 99, packs: 4 };
/** Where the price slider stops: the most people each price covers (15 free, then 65, 115…). */
export const STEPS = Array.from({ length: PLAN.packs + 1 }, (_, i) => PLAN.free + i * PLAN.pack);

/** The problem and the answer, in one headline: the first half while the scraps lie about, the second once they are filed. */
export const SCATTERED = { before: "Work slips when it is scattered.", after: "All Your Team’s Work In One Place", eyebrow: "Workflow Management for teams" };
/** Five scraps of the launch, each of which is really one of the project's tasks. */
export const SCRAPS: { task: string; kind: "note" | "chat" | "cells" | "mail" | "scrawl"; from?: string; text: string }[] = [
  { task: "photos", kind: "note", text: "Photos by the 9th!! ask Jo" },
  { task: "homepage", kind: "cells", from: "launch_plan_v4_FINAL.xlsx", text: "homepage · Lena · 17/3 · WIP?" },
  { task: "checkout", kind: "chat", from: "Arjun, in chat", text: "is anyone fixing checkout on mobile?" },
  { task: "email", kind: "mail", from: "Re: Re: Fwd: launch email", text: "see attached, final copy (I think)" },
  { task: "live", kind: "scrawl", text: "GO LIVE the 23rd??" },
];

/** My Tasks (the app's own sections) and Inbox (its own kinds of update), as Maya sees them. */
export const MINE: { section: string; tasks: { key?: string; title: string; project: string; due: string; tone?: "today" }[] }[] = [
  { section: "Recently assigned", tasks: [{ key: "live", title: "Go live", project: PROJECT, due: "Mar 23" }, { title: "Pick the new suppliers", project: "Sourcing", due: "Mar 26" }] },
  { section: "In progress", tasks: [{ title: "Plan the spring shoot", project: "Brand", due: "Today", tone: "today" }] },
  { section: "In review", tasks: [{ key: "pages", title: "Rewrite product pages", project: PROJECT, due: "Mar 18" }] },
];
export const INBOX: { who: Who; kind: string; did: string; what: string; when: string; unread?: boolean }[] = [
  { who: "arjun", kind: "Assigned", did: "assigned you", what: "Go live", when: "9:12", unread: true },
  { who: "lena", kind: "Mention", did: "mentioned you on", what: "New homepage", when: "8:40", unread: true },
  { who: "jo", kind: "Comment", did: "commented on", what: "Launch email", when: "Yesterday" },
  { who: "arjun", kind: "Status update", did: "posted an update on", what: PROJECT, when: "Yesterday" },
];

/** The rest of the app, a line each (the app's own sidebar and task drawer). */
export const MORE = [
  { key: "subtasks", name: "Subtasks", line: "Break big tasks into smaller ones and track every detail." },
  { key: "comments", name: "Comments", line: "Keep feedback and discussions right where the work happens." },
  { key: "templates", name: "Templates", line: "Launch projects faster with ready-made tasks and sections." },
  { key: "portfolios", name: "Portfolios", line: "Track multiple projects and their progress in one view." },
  { key: "reports", name: "Reports", line: "See team workloads, project health, and progress at a glance." },
  { key: "guests", name: "Guests", line: "Give clients access to their projects, without exposing the rest." },
] as const;

/** What each kind of team does with it. `project` is the small project card's name; its rows are the team's three points. */
export const TEAMS = {
  title: "Every Team Has Work To Do. Make It Easier",
  line: "Grow Work helps every team plan tasks, manage deadlines, and keep projects on track.",
  list: [
    {
      key: "marketing",
      name: "Marketing",
      title: "Maximize Impact & Results",
      text: "Efficient enough to keep creatives, content, and other marketing tasks in one dedicated workspace.",
      project: "Marketing campaign",
      points: ["Organize campaigns and content calendars", "Track creative tasks and approvals through comments", "Keep launch dates and deadlines in view"],
    },
    {
      key: "agencies",
      name: "Agencies",
      title: "Keep Client Work Moving, Without Constant Follow-Ups",
      text: "Manage multiple client projects, assign deliverables, and give clients visibility into their own work.",
      project: "Client projects",
      points: ["Track multiple projects with portfolios", "Keep feedback tied to individual tasks", "Invite clients as guests to specific projects"],
    },
    {
      key: "startups",
      name: "Startups",
      title: "Keep Your Team Rowing In The Same Direction",
      text: "Connect quarterly goals to projects and see how priorities are progressing.",
      project: "Quarterly goals",
      points: ["Assign responsibilities and deadlines", "Track measurable goals and key results", "See what each team member is working on"],
    },
    {
      key: "product",
      name: "Product",
      title: "From Plan To Launch With Fewer Loose Ends",
      text: "Plan a release, assign tasks, and review launch timelines.",
      project: "Release plan",
      points: ["Plan work across list, board, and timeline views", "Track tasks, owners, and milestones", "Monitor release progress and deadlines"],
    },
  ],
} as const;
