"use client";

import { useState, type CSSProperties } from "react";
import { ChevronDown, FolderKanban } from "lucide-react";
import { GOAL, PEOPLE, PROJECT, TASKS, goalPct, pct } from "./copy";
import { Avatar, useProject } from "./Project";
import g from "../growwork.module.css";

const number = (n: number) => n.toLocaleString("en-US");

/** A goal as the app shows it. Move a key result and the goal's progress follows. */
export default function Goals() {
  const [values, setValues] = useState(() => GOAL.results.map((r) => r.now));
  const total = goalPct(values);
  const { count } = useProject();
  return (
    <section className={g.section} id="goals" data-em-tone="bone">
      <div className={`${g.wrap} ${g.split} ${g.even}`}>
        <div className={g.say}>
          <p className={g.eyebrow}>Goals</p>
          <h2>Set Goals And Keep Them Moving</h2>
          <p className={g.line}>Set measurable goals, track key results, and see completion percentages as your team makes progress.</p>
        </div>
        <div className={g.goal}>
          <div className={g.goalHead}>
            <ChevronDown size={16} aria-hidden />
            <div>
              <h3>{GOAL.title}</h3>
              <p>
                <span>
                  <Avatar who={GOAL.owner} />
                  {PEOPLE[GOAL.owner]}
                </span>
                {GOAL.meta.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </p>
            </div>
            <div className={g.goalPct}>
              <p>
                <span className={g.track}>On track</span>
                <output aria-label="Goal progress" htmlFor={GOAL.results.map((_, i) => `result-${i}`).join(" ")}>{total}%</output>
              </p>
              <span className={g.meter} style={{ "--at": `${total}%` } as CSSProperties} />
            </div>
          </div>
          <div className={g.goalBody}>
            <p className={g.small}>Key results</p>
            {GOAL.results.map(({ title, of }, i) => (
              <label key={title} className={g.result}>
                <span>{title}</span>
                <span className={g.value}>
                  <b>{number(values[i])}</b> / {number(of)}
                </span>
                <input type="range" id={`result-${i}`} min={0} max={of} value={values[i]}
                  aria-label={title} aria-valuetext={`${values[i]} of ${of}`}
                  style={{ "--at": `${(100 * values[i]) / of}%` } as CSSProperties}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setValues((prev) => prev.map((v, k) => (k === i ? value : v)));
                  }} />
                <span className={g.resultPct}>{pct(values[i], of)}%</span>
              </label>
            ))}
            <p className={g.small}>Supporting projects</p>
            <p className={g.linked}>
              <FolderKanban size={14} aria-hidden />
              {PROJECT}
              <small>
                {count} of {TASKS.length} tasks done
              </small>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
