"use client";

import { useState, type CSSProperties } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { CheckIcon } from "../../_components/icons";
import { PEOPLE, PRIORITY, SECTIONS, STATUS, STATUSES, TASKS, TODAY, type Status, type Task, type Who } from "./copy";
import g from "../growwork.module.css";

/** The project's tasks, and the one thing the page lets you do to them: tick one off, or back on. */
export function useProject() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const tasks = TASKS.map((t): Task => {
    const flipped = done[t.key];
    if (flipped === undefined) return t;
    return { ...t, status: flipped ? "done" : t.status === "done" ? "todo" : t.status };
  });
  const toggle = (key: string) => {
    const now = tasks.find((t) => t.key === key)!.status === "done";
    setDone((prev) => ({ ...prev, [key]: !now }));
  };
  return { tasks, toggle, count: tasks.filter((t) => t.status === "done").length };
}
export type ProjectState = ReturnType<typeof useProject>;

/** Who a task is on: their initial, in their colour. */
export function Avatar({ who }: { who: Who }) {
  return (
    <span className={g.avatar} data-who={who} aria-hidden>
      {PEOPLE[who][0]}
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

export function TaskList({ tasks, toggle }: ProjectState) {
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

export function Board({ tasks }: ProjectState) {
  return (
    <div className={g.board}>
      {STATUSES.map((status: Status) => {
        const cards = tasks.filter((t) => t.status === status);
        return (
          <div key={status} className={g.col}>
            <p className={g.colName}>
              <i data-status={status} />
              {STATUS[status]}
              <small>{cards.length}</small>
            </p>
            {cards.map((t) => (
              <div key={t.key} className={g.card}>
                <p>{t.title}</p>
                <div>
                  <Flag task={t} />
                  <Due task={t} />
                  <Avatar who={t.who} />
                </div>
              </div>
            ))}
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

export function Calendar({ tasks }: ProjectState) {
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

export function Timeline({ tasks }: ProjectState) {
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
