"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "../../_components/hooks";
import { PEOPLE, PROJECT, SCATTERED, SCRAPS, TASKS } from "./copy";
import { Avatar } from "./Project";
import g from "../growwork.module.css";

/**
 * The problem and the answer in one move: five scraps of a launch (a note, a
 * chat, a spreadsheet row, an email, a scribble) lie about, then file
 * themselves into one project. It happens once when the section is reached;
 * the button does it again, either way.
 */
export default function Scattered() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [tidy, setTidy] = useState(false);
  const touched = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || touched.current) return;
        io.disconnect();
        timer = setTimeout(() => !touched.current && setTidy(true), 1100);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const on = tidy || reduced;
  return (
    <section className={g.scatter} data-em-tone="ink" data-tidy={on ? "" : undefined}>
      <div className={g.wrap}>
        <p className={g.eyebrow}>{SCATTERED.eyebrow}</p>
        <div className={g.scatterHead}>
          <h2>
            <span>{SCATTERED.before}</span>
            <span>{SCATTERED.after}</span>
          </h2>
          <button type="button" className={g.shuffle} aria-pressed={on}
            onClick={() => {
              touched.current = true;
              setTidy(!on);
            }}>
            {on ? "Scatter it again" : "Put it in one place"}
          </button>
        </div>
        <div ref={ref} className={g.desk}>
          <div className={g.sheet} aria-hidden>
            <b>{PROJECT}</b>
            <span>{SCRAPS.length} tasks</span>
          </div>
          {SCRAPS.map((s, i) => {
            const task = TASKS.find((t) => t.key === s.task)!;
            return (
              <div key={s.task} className={g.scrap} data-kind={s.kind} style={{ "--i": i } as CSSProperties}>
                <p className={g.scrapWas} aria-hidden={on}>
                  {s.from ? <small>{s.from}</small> : null}
                  {s.text}
                </p>
                <p className={g.scrapNow} aria-hidden={!on}>
                  <i />
                  <span>{task.title}</span>
                  <Avatar who={task.who} />
                  <em>{PEOPLE[task.who]}</em>
                  <small>Mar {task.due}</small>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
