"use client";

import { useState } from "react";
import { BarChart3, Briefcase, CalendarDays, CircleCheckBig, FolderKanban, GanttChart, Goal, Inbox, KanbanSquare, LayoutDashboard, LayoutTemplate, List, ListFilter, Plus, RotateCcw, Users } from "lucide-react";
import EarlyAccess from "../../_tools/EarlyAccess";
import { CREW, CTA, HERO, PROJECT, SOURCE, SPACE, TASKS, TOOL, VIEWS, VIEW_LINE, type View } from "./copy";
import { Avatar, Board, Calendar, TaskList, Timeline, Toast, useProject } from "./Project";
import g from "../growwork.module.css";

const VIEW_ICON = { List, Board: KanbanSquare, Calendar: CalendarDays, Timeline: GanttChart };
const BODY = { List: TaskList, Board, Calendar, Timeline };
const TRY: Record<View, string> = {
  List: "Tick a task.",
  Board: "Drag a card across, or tap it.",
  Calendar: "Same tasks, by due date.",
  Timeline: "Same tasks, by how long they run.",
};

/* The app's own sidebar, in its order (the app's src/components/app/nav.ts). */
const NAV = [
  [
    { icon: LayoutDashboard, label: "Dashboard" },
    { icon: CircleCheckBig, label: "My Tasks" },
    { icon: Inbox, label: "Inbox" },
  ],
  [
    { icon: FolderKanban, label: "Projects", here: true },
    { icon: Briefcase, label: "Portfolios" },
    { icon: Goal, label: "Goals" },
    { icon: BarChart3, label: "Reports" },
    { icon: Users, label: "Teams" },
    { icon: LayoutTemplate, label: "Templates" },
  ],
];

function Mark() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={g.mark} src="/img/logos/growwork-mark.webp" alt="" width={40} height={40} />;
}

/** The app with one project open, and it works: its four views, its ticks, its board. */
function Window({ view, setView }: { view: View; setView: (v: View) => void }) {
  const { count } = useProject();
  const Body = BODY[view];
  return (
    <div className={g.win}>
      <div className={g.side} aria-hidden>
        <p className={g.sideBrand}>
          <Mark />
          {TOOL}
        </p>
        {NAV.map((items, i) => (
          <ul key={i}>
            {items.map(({ icon: Icon, label, ...item }) => (
              <li key={label} data-here={"here" in item ? "" : undefined}>
                <Icon size={15} />
                {label}
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div className={g.main}>
        <div className={g.head}>
          <p className={g.title}>
            <i aria-hidden />
            {PROJECT}
            <span className={g.track}>On track</span>
          </p>
          <span className={g.stack} aria-hidden>
            {CREW.map((w) => (
              <Avatar key={w} who={w} />
            ))}
          </span>
          <span className={g.sum} aria-live="polite">
            <i style={{ "--at": `${(100 * count) / TASKS.length}%` } as React.CSSProperties} aria-hidden />
            {count} of {TASKS.length} done
          </span>
        </div>
        <div className={g.tools}>
          <div className={g.tabs} role="tablist" aria-label="View the project as">
            {VIEWS.map((v) => {
              const Icon = VIEW_ICON[v];
              return (
                <button key={v} type="button" role="tab" id={`view-${v}`} aria-selected={v === view} aria-controls="view-panel" onClick={() => setView(v)}>
                  <Icon size={14} aria-hidden />
                  {v}
                </button>
              );
            })}
          </div>
          <span className={g.ghost} aria-hidden>
            <ListFilter size={14} />
            Filter
          </span>
          <span className={g.primary} aria-hidden>
            <Plus size={14} />
            Add task
          </span>
        </div>
        <div key={view} id="view-panel" role="tabpanel" aria-labelledby={`view-${view}`} className={g.stage} data-view={view}>
          <Body />
        </div>
        <Toast />
      </div>
    </div>
  );
}

export default function Hero() {
  const [view, setView] = useState<View>("List");
  const { count, reset } = useProject();
  const all = count === TASKS.length;
  return (
    <section className={g.hero} data-em-tone="bone">
      <div className={g.wrap}>
        <div className={g.heroHead}>
          <p className={g.brand}>
            <Mark />
            {TOOL}
            <span>{HERO.eyebrow}</span>
          </p>
          <h1>{HERO.title}</h1>
          <div className={g.heroSide}>
            <p className={g.lede}>
              {HERO.line} <b>{HERO.free}</b>
            </p>
            <div className={g.ctas}>
              <EarlyAccess tool={TOOL} source={SOURCE}>{CTA}</EarlyAccess>
              <a className={g.more} href="#price">{HERO.more}</a>
            </div>
          </div>
        </div>
        <div className={g.mat}>
          <div className={g.space}>
            <p className={g.eyebrow}>{SPACE.eyebrow}</p>
            <h2>{SPACE.title}</h2>
            <p className={`${g.line} ${g.lineWide}`}>{SPACE.line}</p>
          </div>
          <p className={g.live}>
            <b>This one works</b>
            <span aria-live="polite">{all ? "All eight done. That is the whole job." : TRY[view]}</span>
            <button type="button" onClick={reset}>
              <RotateCcw size={13} aria-hidden />
              Reset
            </button>
          </p>
          <Window view={view} setView={setView} />
        </div>
        <div className={g.picks}>
          {VIEWS.map((v) => {
            const Icon = VIEW_ICON[v];
            return (
              <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)}>
                <Icon size={18} aria-hidden />
                <b>{v}</b>
                <span>{VIEW_LINE[v]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
