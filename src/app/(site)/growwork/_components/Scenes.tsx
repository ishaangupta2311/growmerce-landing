"use client";

import { useState, type CSSProperties } from "react";
import { Slate } from "../../_tools/bits";
import { useScene } from "../../_tools/hooks";
import { GOAL, PLAN, SCENES, VIEWS, goalPct, priceFor, sceneNo, type View } from "./copy";
import Project from "./Project";
import t from "../../_tools/tools.module.css";
import p from "../../_tools/price.module.css";
import g from "../growwork.module.css";

const VIEW_BEATS = [2200, 2200, 2200] as const;

/** One project, four views. They play through once; picking one stops that for good. */
export function Views() {
  const { ref, beat, attrs } = useScene(VIEW_BEATS);
  const [picked, setPicked] = useState<View | null>(null);
  const view = picked ?? VIEWS[beat];
  return (
    <section ref={ref} className={`${t.scene} ${t.sand} ${g.views}`} data-em-tone="bone" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn}`}>
        <div className={t.copy}>
          <Slate n={sceneNo("views")}>{SCENES.views.name}</Slate>
          <h2 className={`${t.h2} ${g.accent}`}>
            One project. Four ways to <em>see</em> it.
          </h2>
          <p className={t.line}>{SCENES.views.line}</p>
          <div className={g.picks} role="group" aria-label="View the project as">
            {VIEWS.map((v) => (
              <button key={v} type="button" aria-pressed={v === view} onClick={() => setPicked(v)}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className={t.art}>
          <Project view={view} />
        </div>
      </div>
    </section>
  );
}

const GOAL_BEATS = [500] as const;

/** A goal: its key results fill, and the ring with them. */
export function Goals() {
  const { ref, beat, attrs } = useScene(GOAL_BEATS);
  const pct = goalPct();
  const on = beat > 0 ? "" : undefined;
  return (
    <section ref={ref} className={`${t.scene} ${t.cut} ${g.goals}`} data-em-tone="ink" {...attrs}>
      <div className={`${t.wrap} ${t.sceneIn} ${t.flip}`}>
        <div className={t.copy}>
          <Slate n={sceneNo("goals")}>{SCENES.goals.name}</Slate>
          <h2 className={`${t.h2} ${g.accent}`}>
            Know if you’re on <em>track</em>.
          </h2>
          <p className={t.line}>{SCENES.goals.line}</p>
        </div>
        <div className={t.art}>
          <div className={g.goal} data-go={on}>
            <div className={g.ring} role="img" aria-label={`${pct}% of the way there`}>
              <svg viewBox="0 0 200 200" aria-hidden>
                <circle cx="100" cy="100" r="88" />
                <circle cx="100" cy="100" r="88" pathLength={100} style={{ "--pct": pct } as CSSProperties} />
              </svg>
              <span className={g.ringNum}>
                {pct}
                <sup>%</sup>
              </span>
            </div>
            <div className={g.goalBody}>
              <p className={g.goalTop}>
                <b>{GOAL.title}</b>
                <span>{GOAL.due}</span>
              </p>
              <ul className={g.results}>
                {GOAL.results.map((r, i) => (
                  <li key={r.title} style={{ "--k": i, "--at": r.now / r.of } as CSSProperties}>
                    <span>{r.title}</span>
                    <span>
                      <b>{r.now.toLocaleString("en-US")}</b> / {r.of.toLocaleString("en-US")}
                    </span>
                    <i aria-hidden />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The price: say how many you are, and it says what you pay. */
export function TeamPrice() {
  const { ref, attrs } = useScene([]);
  const [people, setPeople] = useState(8);
  const price = priceFor(people);
  return (
    <section ref={ref} className={`${t.scene} ${g.price}`} data-em-tone="bone" {...attrs}>
      <div className={`${t.wrap} ${g.priceIn}`}>
        <h2 className={`${t.h2} ${g.accent}`}>
          Free for your first <em>{PLAN.free}</em> people.
        </h2>
        <p className={t.line}>{SCENES.price.line}</p>
        <output className={g.sum} htmlFor="team-size">
          <span className={p.figNum}>
            {price ? (
              <>
                <sup>$</sup>
                {price}
              </>
            ) : (
              "Free"
            )}
          </span>
          <span className={g.per}>{price ? "a month" : `for up to ${PLAN.free} people`}</span>
        </output>
        <label className={g.size} style={{ "--at": (people - 1) / (PLAN.most - 1) } as CSSProperties}>
          <span>
            A team of <b>{people}</b>
          </span>
          <input id="team-size" type="range" min={1} max={PLAN.most} value={people} onChange={(e) => setPeople(Number(e.target.value))} />
        </label>
      </div>
    </section>
  );
}
