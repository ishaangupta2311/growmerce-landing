"use client";

import { useState } from "react";
import { CalendarDays, GanttChart, KanbanSquare, List } from "lucide-react";
import { PROJECT, TASKS, VIEWS, VIEW_LINE, type View } from "./copy";
import { Board, Calendar, TaskList, Timeline, useProject } from "./Project";
import g from "../growwork.module.css";

export const VIEW_ICON = { List, Board: KanbanSquare, Calendar: CalendarDays, Timeline: GanttChart };
const BODY = { List: TaskList, Board, Calendar, Timeline };

/** One project, and the four ways the app shows it. Pick one. */
export default function Views() {
  const [view, setView] = useState<View>("Board");
  const project = useProject();
  const Body = BODY[view];
  return (
    <section className={g.section} id="views" data-em-tone="bone">
      <div className={`${g.wrap} ${g.split}`}>
        <div className={g.say}>
          <p className={g.eyebrow}>Views</p>
          <h2>One project. Four ways to see it.</h2>
          <div className={g.picks} role="tablist" aria-label="View the project as">
            {VIEWS.map((v) => {
              const Icon = VIEW_ICON[v];
              return (
                <button key={v} type="button" role="tab" id={`view-${v}`} aria-selected={v === view} aria-controls="view-panel" onClick={() => setView(v)}>
                  <Icon size={18} aria-hidden />
                  <b>{v}</b>
                  <span>{VIEW_LINE[v]}</span>
                </button>
              );
            })}
          </div>
          <p className={g.pickLine} aria-hidden>{VIEW_LINE[view]}</p>
        </div>
        <div className={g.panel} id="view-panel" role="tabpanel" aria-labelledby={`view-${view}`}>
          <div className={g.panelBar}>
            <b>{PROJECT}</b>
            <span>
              {project.count} of {TASKS.length} done
            </span>
          </div>
          <div key={view} className={g.panelBody} data-view={view}>
            <Body {...project} />
          </div>
        </div>
      </div>
    </section>
  );
}
