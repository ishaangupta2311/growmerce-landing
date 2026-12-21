"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { CheckIcon } from "../../_components/icons";
import { PEOPLE, PRIORITY, SECTIONS, STATUS, STATUSES, TASKS, TODAY, type Status, type Task, type Who } from "./copy";
import g from "../growwork.module.css";

/* One project for the whole page. Whatever a visitor does to it in the hero
   (tick a task, move a card) is what every other picture of it shows. */
type Project = {
  tasks: Task[];
  count: number;
  /** The task last finished, and how many have been: the confetti's cue. */
  cheer: { key: string; n: number } | null;
  toggle: (key: string) => void;
  move: (key: string, status: Status) => void;
  reset: () => void;
};
const Ctx = createContext<Project | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [moved, setMoved] = useState<Record<string, Status>>({});
  const [cheer, setCheer] = useState<Project["cheer"]>(null);
  const tasks = TASKS.map((t) => (moved[t.key] ? { ...t, status: moved[t.key] } : t));
  const move = (key: string, status: Status) => {
    const now = tasks.find((t) => t.key === key)!.status;
    if (now === status) return;
    setMoved((prev) => ({ ...prev, [key]: status }));
    if (status === "done") setCheer((c) => ({ key, n: (c?.n ?? 0) + 1 }));
  };
  const toggle = (key: string) => move(key, tasks.find((t) => t.key === key)!.status === "done" ? "todo" : "done");
  const reset = () => {
    setMoved({});
    setCheer(null);
  };
  return <Ctx.Provider value={{ tasks, count: tasks.filter((t) => t.status === "done").length, cheer, toggle, move, reset }}>{children}</Ctx.Provider>;
}
export function useProject() {
  const project = useContext(Ctx);
  if (!project) throw new Error("useProject outside ProjectProvider");
  return project;
}

/** Who a task is on: their initial, in their colour. */
export function Avatar({ who }: { who: Who }) {
  return (
    <span className={g.avatar} data-who={who} aria-hidden>
      {PEOPLE[who][0]}
    </span>
  );
}

/** A puff of confetti where a task was just finished (the app throws confetti too). */
const BITS = Array.from({ length: 10 }, (_, i) => i);
function Cheer({ of }: { of: string }) {
  const { cheer } = useProject();
  if (cheer?.key !== of) return null;
  return (
    <span key={cheer.n} className={g.cheer} aria-hidden>
      {BITS.map((i) => (
        <i key={i} style={{ "--a": `${i * 36 + (i % 2) * 14}deg`, "--d": `${22 + (i % 3) * 9}px` } as CSSProperties} />
      ))}
    </span>
  );
}

const date = (day: number) => `Mar ${day}`;

function Due({ task }: { task: Task }) {
  const tone = task.status === "done" ? "past" : task.due < TODAY ? "late" : undefined;
  return (
    <span className={g.due} data-tone={tone}>
      {date(task.due)}
    </span>
  );
}

function Flag({ task }: { task: Task }) {
  return (
    <span className={g.flag} data-priority={task.priority}>
      <i />
      {PRIORITY[task.priority]}
    </span>
  );
}

export function TaskList() {
  const { tasks, toggle } = useProject();
  return (
    <div className={g.list}>
      <div className={`${g.row} ${g.heads}`} aria-hidden>
        <span>Task name</span>
        <span>Assignee</span>
        <span>Due date</span>
        <span>Priority</span>
      </div>
      {SECTIONS.map((section) => {
        const rows = tasks.filter((t) => t.section === section);
        return (
          <div key={section} className={g.group}>
            <p className={g.groupName}>
              <ChevronDown size={14} aria-hidden />
              {section}
              <small>{rows.length}</small>
            </p>
            {rows.map((t) => {
              const done = t.status === "done";
              return (
                <div key={t.key} className={g.row} data-done={done ? "" : undefined}>
                  <span className={g.name}>
                    <button type="button" role="checkbox" aria-checked={done} aria-label={`${t.title}: done`} className={g.check} onClick={() => toggle(t.key)}>
                      <CheckIcon />
                      <Cheer of={t.key} />
                    </button>
                    <span>{t.title}</span>
                    {t.status === "doing" || t.status === "review" ? (
                      <em className={g.state} data-status={t.status}>
                        {STATUS[t.status]}
                      </em>
                    ) : null}
                  </span>
                  <span className={g.person}>
                    <Avatar who={t.who} />
                    <span>{PEOPLE[t.who]}</span>
                  </span>
                  <Due task={t} />
                  <Flag task={t} />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

const next = (status: Status) => STATUSES[(STATUSES.indexOf(status) + 1) % STATUSES.length];

/**
 * The board. With a mouse a card is dragged to another column; a click, a tap
 * or Enter moves it one column on (a finger has to be free to scroll the page).
 */
export function Board() {
  const { tasks, move } = useProject();
  const [drag, setDrag] = useState<{ key: string; x: number; y: number; over: Status | null } | null>(null);
  const start = useRef<{ key: string; x: number; y: number; dragged: boolean } | null>(null);

  const overColumn = (x: number, y: number) => {
    const col = document.elementsFromPoint(x, y).find((el) => el instanceof HTMLElement && el.dataset.col);
    return ((col as HTMLElement | undefined)?.dataset.col as Status | undefined) ?? null;
  };
  const onDown = (e: PointerEvent<HTMLButtonElement>, key: string) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    start.current = { key, x: e.clientX, y: e.clientY, dragged: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (!s) return;
    const x = e.clientX - s.x;
    const y = e.clientY - s.y;
    if (!s.dragged && Math.hypot(x, y) < 5) return;
    s.dragged = true;
    setDrag({ key: s.key, x, y, over: overColumn(e.clientX, e.clientY) });
  };
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    start.current = null;
    if (!s?.dragged) return;
    const over = overColumn(e.clientX, e.clientY);
    if (over) move(s.key, over);
    setDrag(null);
    /* The click that follows a drag is not a "move it on". */
    skip.current = true;
    setTimeout(() => (skip.current = false), 0);
  };
  const skip = useRef(false);

  return (
    <div className={g.board} data-dragging={drag ? "" : undefined}>
      {STATUSES.map((status) => {
        const cards = tasks.filter((t) => t.status === status);
        return (
          <div key={status} className={g.col} data-col={status} data-over={drag?.over === status ? "" : undefined}>
            <p className={g.colName}>
              <i data-status={status} />
              {STATUS[status]}
              <small>{cards.length}</small>
            </p>
            {cards.map((t) => {
              const held = drag?.key === t.key;
              return (
                <button key={t.key} type="button" className={g.card} data-held={held ? "" : undefined}
                  style={held ? ({ transform: `translate(${drag.x}px, ${drag.y}px) rotate(2.5deg)` } as CSSProperties) : undefined}
                  aria-label={`${t.title}, ${STATUS[t.status]}. Move to ${STATUS[next(t.status)]}`}
                  onPointerDown={(e) => onDown(e, t.key)} onPointerMove={onMove} onPointerUp={onUp}
                  onPointerCancel={() => {
                    start.current = null;
                    setDrag(null);
                  }}
                  onClick={() => {
                    if (!skip.current) move(t.key, next(t.status));
                  }}>
                  <span>{t.title}</span>
                  <span>
                    <Flag task={t} />
                    <Due task={t} />
                    <Avatar who={t.who} />
                  </span>
                  <Cheer of={t.key} />
                </button>
              );
            })}
            <p className={g.add} aria-hidden>
              <Plus size={14} />
              Add task
            </p>
          </div>
        );
      })}
    </div>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const WEEKS = [1, 8, 15, 22];

export function Calendar() {
  const { tasks } = useProject();
  return (
    <div className={g.cal}>
      <div className={g.calBar}>
        <b>March</b>
        <span>2027</span>
        <span className={g.calNav} aria-hidden>
          <i>Today</i>
          <ChevronLeft size={16} />
          <ChevronRight size={16} />
        </span>
      </div>
      <div className={g.calGrid}>
        {DAYS.map((d) => (
          <span key={d} className={g.dayName}>
            {d}
          </span>
        ))}
        {WEEKS.flatMap((week) =>
          DAYS.map((_, i) => {
            const day = week + i;
            return (
              <div key={day} className={g.day}>
                <b data-today={day === TODAY ? "" : undefined}>{day}</b>
                {tasks
                  .filter((t) => t.due === day)
                  .map((t) => (
                    <span key={t.key} className={g.chip} data-status={t.status}>
                      {t.title}
                    </span>
                  ))}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}

const SPAN = 28;

export function Timeline() {
  const { tasks } = useProject();
  return (
    <div className={g.time} style={{ "--today": (TODAY - 0.5) / SPAN } as CSSProperties}>
      <div className={`${g.timeRow} ${g.weeks}`} aria-hidden>
        <span>March 2027</span>
        <div>
          {WEEKS.map((w) => (
            <span key={w}>{date(w)}</span>
          ))}
        </div>
      </div>
      <div className={g.timeBody}>
        <span className={g.now} aria-hidden>
          <i>Today</i>
        </span>
        {SECTIONS.map((section) => (
          <div key={section}>
            <p className={g.timeGroup}>{section}</p>
            {tasks
              .filter((t) => t.section === section)
              .map((t) => (
                <div key={t.key} className={g.timeRow}>
                  <span>{t.title}</span>
                  <div>
                    <span className={g.bar} data-status={t.status} title={`${date(t.from)} to ${date(t.due)}`}
                      style={{ "--from": (t.from - 1) / SPAN, "--len": (t.due - t.from + 1) / SPAN } as CSSProperties}>
                      <Avatar who={t.who} />
                    </span>
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A toast like the app's own, for the task just finished, with its Undo. */
export function Toast() {
  const { cheer, tasks, move } = useProject();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!cheer) return;
    const t = setTimeout(() => setShown(cheer.n), 4200);
    return () => clearTimeout(t);
  }, [cheer]);
  const task = cheer && cheer.n !== shown ? tasks.find((t) => t.key === cheer.key) : null;
  if (!task || task.status !== "done") return null;
  return (
    <div key={cheer!.n} className={g.toast} role="status">
      <span className={g.toastTick} aria-hidden>
        <CheckIcon />
      </span>
      <p>
        <b>Task completed</b>
        {task.title}
      </p>
      <button type="button" onClick={() => move(task.key, TASKS.find((t) => t.key === task.key)!.status === "done" ? "todo" : TASKS.find((t) => t.key === task.key)!.status)}>
        Undo
      </button>
    </div>
  );
}
