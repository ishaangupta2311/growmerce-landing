"use client";

import { useState, type CSSProperties } from "react";
import { CalendarDays, Columns3, GanttChart, ListChecks } from "lucide-react";
import { PLUSH } from "../../_tools/bits";
import EarlyAccess from "../../_tools/EarlyAccess";
import { CREW, CTA, GOAL, PLAN, SOURCE, TOOL, VIEWS, goalPct, priceFor, type View } from "./copy";
import Project from "./Project";
import g from "../growwork.module.css";

const icons = { Board: Columns3, List: ListChecks, Calendar: CalendarDays, Timeline: GanttChart };

export function Views() {
  const [view, setView] = useState<View>("Board");
  return (
    <section className={g.views} id="scene-views" data-em-tone="bone">
      <div className={g.wrap}>
        <div className={g.intro}>
          <h2 className={g.accent}><span>One project.</span> Four ways to <em>see</em> it.</h2>
          <p>Pick a view. Tap a task to change its status.</p>
        </div>
        <div className={g.folder}>
          <div className={g.picks} role="group" aria-label="View the project as">
            {VIEWS.map((v) => {
              const Icon = icons[v];
              return (
                <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)}>
                  <Icon aria-hidden size={19} />{v}
                </button>
              );
            })}
          </div>
          <Project view={view} />
        </div>
      </div>
    </section>
  );
}

const number = (n: number) => n.toLocaleString("en-US");

export function Goals() {
  const [values, setValues] = useState(() => GOAL.results.map((r) => r.now));
  const pct = goalPct(values);
  return (
    <section className={g.goals} id="scene-goals" data-em-tone="ink">
      <div className={g.wrap}>
        <div className={g.intro}>
          <h2 className={g.accent}>Know if you’re on <em>track</em>.</h2>
          <p>A goal’s progress is the average of its key results.</p>
        </div>
        <div className={g.console}>
          <div className={g.dial}>
            <svg viewBox="0 0 400 212" aria-hidden>
              {Array.from({ length: 101 }, (_, i) => (
                <path key={i} d={i % 10 === 0 ? "M200 4v38" : "M200 4v23"}
                  transform={`rotate(${(i - 50) * 1.8} 200 200)`} strokeWidth={i % 10 === 0 ? 5 : 3}
                  stroke={pct > 0 && i <= pct ? "var(--amber)" : "#744340"} />
              ))}
            </svg>
            <output htmlFor={GOAL.results.map((_, i) => `result-${i}`).join(" ")} aria-label="Goal progress">
              {pct}<sup>%</sup>
            </output>
          </div>
          <div className={g.results}>
            <h3>{GOAL.title} <span>{GOAL.due}</span></h3>
            {GOAL.results.map(({ title, of }, i) => (
              <label key={title}>
                {title}
                <span><b>{number(values[i])}</b> / {number(of)}</span>
                <input type="range" id={`result-${i}`} min={0} max={of} value={values[i]}
                  aria-label={title} aria-valuetext={`${values[i]} of ${of}`}
                  style={{ "--at": `${100 * values[i] / of}%` } as CSSProperties}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setValues((prev) => prev.map((v, k) => k === i ? value : v));
                  }} />
              </label>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const sizes = Array.from({ length: (PLAN.most - PLAN.free) / PLAN.pack + 1 }, (_, i) => PLAN.free + i * PLAN.pack);

export function TeamPrice() {
  const [people, setPeople] = useState(PLAN.free);
  const price = priceFor(people);
  return (
    <section className={g.price} id="price" data-em-tone="bone">
      <div className={g.wrap}>
        <div className={g.intro}>
          <h2 className={g.accent}>Free for your first <em>{PLAN.free}</em> people.</h2>
          <p>Then ${PLAN.price} a month for every {PLAN.pack} more. Every feature included.</p>
          <div className={g.crew} aria-hidden>
            {CREW.map((w) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={w} src={`${PLUSH}/role/team-${w}.webp`} alt="" width={900} height={900} loading="lazy" />
            ))}
          </div>
        </div>
        <div className={g.receipt}>
          <h3>{TOOL} <span>Early access</span></h3>
          <p>A team of up to <b>{people}</b></p>
          <div className={g.sizes} role="group" aria-label="Team size">
            {sizes.map((size) => (
              <button key={size} type="button" aria-pressed={size === people} onClick={() => setPeople(size)}>{size}</button>
            ))}
          </div>
          <output aria-live="polite">
            <b>{price ? `$${price}` : "Free"}</b>
            <span>{price ? "a month" : `for up to ${PLAN.free} people`}</span>
          </output>
          <EarlyAccess tool={TOOL} source={SOURCE}>{CTA}</EarlyAccess>
        </div>
      </div>
    </section>
  );
}
