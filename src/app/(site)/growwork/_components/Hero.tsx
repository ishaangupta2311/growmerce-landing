"use client";

import { BarChart3, Briefcase, CircleCheckBig, FolderKanban, Goal, Inbox, LayoutDashboard, LayoutTemplate, ListFilter, Plus, Users } from "lucide-react";
import EarlyAccess from "../../_tools/EarlyAccess";
import { CREW, CTA, HERO, PROJECT, SOURCE, TASKS, TOOL, VIEWS } from "./copy";
import { Avatar, TaskList, useProject } from "./Project";
import { VIEW_ICON } from "./Views";
import g from "../growwork.module.css";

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

/** The app with one project open as a list: the product, drawn in HTML. */
function Window() {
  const project = useProject();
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
          <span className={g.sum}>
            {project.count} of {TASKS.length} done
          </span>
        </div>
        <div className={g.tools} aria-hidden>
          <span className={g.tabs}>
            {VIEWS.map((v) => {
              const Icon = VIEW_ICON[v];
              return (
                <span key={v} data-on={v === "List" ? "" : undefined}>
                  <Icon size={14} />
                  {v}
                </span>
              );
            })}
          </span>
          <span className={g.ghost}>
            <ListFilter size={14} />
            Filter
          </span>
          <span className={g.primary}>
            <Plus size={14} />
            Add task
          </span>
        </div>
        <TaskList {...project} />
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className={g.hero} data-em-tone="bone">
      <div className={g.wrap}>
        <div className={g.heroHead}>
          <div>
            <p className={g.brand}>
              <Mark />
              {TOOL}
              <span>Early access</span>
            </p>
            <h1>{HERO.title}</h1>
          </div>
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
          <Window />
        </div>
      </div>
    </section>
  );
}
