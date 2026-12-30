"use client";

import { useRef, useState } from "react";
import { CalendarDays, FolderKanban } from "lucide-react";
import { CheckIcon } from "../../_components/icons";
import { TEAMS } from "./copy";
import g from "../growwork.module.css";

/**
 * What each kind of team does with it, one team at a time: the words on the
 * left, and on the right its three points as the tasks of a small project.
 * All four are in the page; the ones not picked are hidden.
 */
export default function Teams() {
  const [on, setOn] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const move = (e: React.KeyboardEvent) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const n = (on + by + TEAMS.list.length) % TEAMS.list.length;
    setOn(n);
    (tabs.current?.children[n] as HTMLElement | undefined)?.focus();
  };
  return (
    <section className={g.section} id="teams" data-em-tone="bone">
      <div className={g.wrap}>
        <h2>{TEAMS.title}</h2>
        <p className={`${g.line} ${g.lineWide}`}>{TEAMS.line}</p>
        <div ref={tabs} className={g.teamTabs} role="tablist" aria-label="Teams" onKeyDown={move}>
          {TEAMS.list.map((t, i) => (
            <button key={t.key} type="button" role="tab" id={`team-${t.key}`} aria-selected={i === on} aria-controls={`team-${t.key}-panel`} tabIndex={i === on ? 0 : -1} onClick={() => setOn(i)}>
              {t.name}
            </button>
          ))}
        </div>
        <div className={g.teams}>
          {TEAMS.list.map((t, i) => (
            <div key={t.key} role="tabpanel" id={`team-${t.key}-panel`} aria-labelledby={`team-${t.key}`} aria-hidden={i !== on || undefined} data-on={i === on ? "" : undefined} className={g.teamPanel}>
              <div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </div>
              <div className={g.teamCard}>
                <p>
                  <FolderKanban size={20} aria-hidden />
                  <b>{t.project}</b>
                  <span className={g.track}>On track</span>
                </p>
                <ul>
                  {t.points.map((x, k) => (
                    <li key={x} data-done={k === 0 ? "" : undefined}>
                      <i aria-hidden>
                        <CheckIcon />
                      </i>
                      {x}
                      <CalendarDays size={17} aria-hidden />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
