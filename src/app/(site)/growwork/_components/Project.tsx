import { useState, type CSSProperties } from "react";
import { RotateCcw } from "lucide-react";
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

/** Tasks retain their identity, focus and status when the view changes. */
export default function Project({ view }: { view: View }) {
  const [columns, setColumns] = useState(() => TASKS.map((t) => t.col));
  const counts = COLS.map((_, i) => columns.filter((c) => c === i).length);
  return (
    <div className={g.win} data-view={view}>
      <div className={g.bar}>
        <b>{PROJECT}</b>
        <span className={g.count} aria-live="polite">{counts[2]} / {TASKS.length} done</span>
        <button type="button" aria-label="Reset project" title="Reset project" onClick={() => setColumns(TASKS.map((t) => t.col))}>
          <RotateCcw size={16} aria-hidden />
        </button>
        <span className={g.barCrew} aria-hidden>
          {CREW.map((w) => (
            <Face key={w} who={w} />
          ))}
        </span>
      </div>
      <div className={g.stage} style={{ "--rows": Math.max(...counts) } as CSSProperties}>
        <div className={g.grid} data-for="Board" aria-hidden>
          {COLS.map((name, i) => (
            <span key={name} className={g.col}>
              <i data-col={i} />
              {name}
              <small>{counts[i]}</small>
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
        <div className={g.tasks}>
          {TASKS.map((t, i) => {
            const col = columns[i];
            const next = ((col + 1) % COLS.length) as Col;
            const at = {
              "--i": i,
              "--col": col,
              "--row": columns.slice(0, i).filter((c) => c === col).length,
              "--week": Math.floor((t.due - 1) / 7),
              "--day": (t.due - 1) % 7,
              "--from": workday(t.from),
              "--len": workday(t.due) - workday(t.from) + 1,
            } as CSSProperties;
            return (
              <button type="button" key={t.key} className={g.task} style={at} data-col={col}
                aria-label={`${t.title}, Mar ${t.due}, ${COLS[col]}. Move to ${COLS[next]}`}
                title={`Move to ${COLS[next]}`}
                onClick={() => setColumns((prev) => prev.map((c, k) => i === k ? next : c))}>
                <span className={g.tick} aria-hidden>
                  <CheckIcon />
                </span>
                <span className={g.taskName}>{t.title}</span>
                <span className={g.status}>{COLS[col]}</span>
                <span className={g.due}>Mar {t.due}</span>
                <Face who={t.who} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
