import type { CSSProperties } from "react";
import { CheckIcon } from "../../_components/icons";
import { PLUSH } from "../../_tools/bits";
import { COLS, CREW, PROJECT, TASKS, type Col, type View, type Who } from "./copy";
import g from "../growwork.module.css";

/** One of the crew, in a circle: who a task is on. */
function Face({ who }: { who: Who }) {
  return (
    <span className={g.face} data-who={who} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${PLUSH}/role/team-${who}.webp`} alt="" width={900} height={900} loading="lazy" />
    </span>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const WEEKS = [1, 8, 15, 22];
/** A weekday of the month as a working day, counted from 0 (the month starts on a Monday). */
const workday = (day: number) => Math.floor((day - 1) / 7) * 5 + ((day - 1) % 7);

/**
 * The project, in the app's window: the same six tasks whichever way you look
 * at them. Every task is one element that stays mounted, and each view only
 * says where it stands (growwork.module.css, [data-view]), so changing the
 * view walks the tasks from their rows to their columns to their days. Where
 * a task stands is worked out in CSS from a few numbers set here: its place
 * in the list, its column and place in it, its week and day, its first day
 * and how many it takes.
 *
 * `moved` puts a task in another column (the hero's board at work).
 */
export default function Project({ view, moved = {}, className = "" }: { view: View; moved?: Partial<Record<string, Col>>; className?: string }) {
  const colOf = (key: string, col: Col) => moved[key] ?? col;
  const rowOf = (key: string, col: Col) => {
    /* A card that has just moved goes on top of its new column. */
    const inCol = TASKS.filter((t) => colOf(t.key, t.col) === col).sort((a, b) => Number(moved[b.key] !== undefined) - Number(moved[a.key] !== undefined));
    return inCol.findIndex((t) => t.key === key);
  };
  return (
    <div className={`${g.win} ${className}`} data-view={view}>
      <div className={g.bar}>
        <span className={g.barMark} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logos/growwork-mark.webp" alt="" width={384} height={384} />
        </span>
        <b>{PROJECT}</b>
        <span className={g.barCrew} aria-hidden>
          {CREW.map((w) => (
            <Face key={w} who={w} />
          ))}
        </span>
      </div>
      <div className={g.stage}>
        <div className={g.grid} data-for="Board" aria-hidden>
          {COLS.map((name, i) => (
            <span key={name} className={g.col}>
              <i data-col={i} />
              {name}
              <small>{TASKS.filter((t) => colOf(t.key, t.col) === i).length}</small>
            </span>
          ))}
        </div>
        <div className={g.grid} data-for="Calendar" aria-hidden>
          {DAYS.map((d) => (
            <span key={d} className={g.dayName}>
              {d}
            </span>
          ))}
          {WEEKS.flatMap((w) =>
            DAYS.map((d, i) => (
              <span key={w + i} className={g.day}>
                {w + i}
              </span>
            )),
          )}
        </div>
        <div className={g.grid} data-for="Timeline" aria-hidden>
          {WEEKS.map((w) => (
            <span key={w} className={g.week}>
              Mar {w}
            </span>
          ))}
        </div>
        <ul className={g.tasks}>
          {TASKS.map((t, i) => {
            const col = colOf(t.key, t.col);
            const at = {
              "--i": i,
              "--col": col,
              "--row": rowOf(t.key, col),
              "--week": Math.floor((t.due - 1) / 7),
              "--day": (t.due - 1) % 7,
              "--from": workday(t.from),
              "--len": workday(t.due) - workday(t.from) + 1,
            } as CSSProperties;
            return (
              <li key={t.key} className={g.task} style={at} data-col={col}>
                <span className={g.tick} aria-hidden>
                  <CheckIcon />
                </span>
                <span className={g.taskName}>{t.title}</span>
                <span className={g.status}>{COLS[col]}</span>
                <span className={g.due}>Mar {t.due}</span>
                <Face who={t.who} />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
