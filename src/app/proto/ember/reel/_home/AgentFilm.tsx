"use client";

import { useState } from "react";
import { useOnScreen } from "../../_components/hooks";
import AgentClips from "./agent/Clips";
import AgentScenes from "./agent/Scenes";
import { AGENT_FILM as F } from "./copy";
import { Identity, Marks, Problem, Ticks, useStep } from "./steps";
import Sun from "./Sun";
import p from "./problems.module.css";

/* The two ways to watch the five problems. Each is one self-contained
   component around the shared carousel; to settle on one, delete the other
   component, this map and the toggle below. */
const MODES = { video: AgentClips, scenes: AgentScenes } as const;
type Mode = keyof typeof MODES;

const ID = "sc-agent";
const N = F.problems.length;
const LABELS = [...F.problems.map((pr, i) => `Problem ${i + 1}: ${pr.title}`), F.payoff.line];

/**
 * Scene 01: Growmerce Agent, by way of the five problems it is for:
 *   1  Too many results
 *   2  Filters fail
 *   3  Choosing is exhausting
 *   4  The store doesn't speak your language
 *   5  No one to ask
 * The scene is pinned and scrolling steps through them, a carousel turning
 * one place each time; the sixth step is the end: someone to ask, and the
 * link to the Agent's own page, where it answers.
 */
export default function AgentFilm() {
  const { ref, step } = useStep<HTMLElement>();
  const live = useOnScreen(ref, "-25% 0px -25% 0px");
  const [mode, setMode] = useState<Mode>("video");
  const Cards = MODES[mode];
  const [before, accent, after] = F.headline;
  return (
    <section ref={ref} id={ID} className={p.agent} style={{ "--steps": N + 1 } as React.CSSProperties} data-em-tone="bone">
      <Marks id={ID} count={N + 1} />
      <div className={p.pin}>
        <div className={p.stage} data-end={step === N ? "" : undefined} data-live={live ? "" : undefined}>
          {/* The ground at dusk, coming on (see .ground). */}
          <span className={p.ground} data-sun-with="2" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <Sun where="agent" />
          {/* The words land as the sun does (data-sun-with: see sun.module.css). */}
          <div className={p.top} data-sun-with="1">
            <Identity name={F.name} icon="/r2/reel/plush/p-front.webp" cutout="plush" />
            <p className={`${p.head} ${p.fade}`} aria-hidden={step === N || undefined}>
              {before} <em>{accent}</em>
              {after}
            </p>
            <ol className={p.now}>
              {F.problems.map((pr, i) => (
                <li key={pr.title} data-on={i === step ? "" : undefined} aria-hidden={i !== step || undefined}>
                  <Problem i={i} count={N} title={pr.title} accent={pr.accent} />
                </li>
              ))}
            </ol>
          </div>
          {/* The end card's small sun. It goes out as the scene starts to leave, so the big one is the only one on its way down.
              Here, not in the cards: switching mode remounts those, and SunTravel finds this once. */}
          <span className={p.sunOut} data-sun-with="2" aria-hidden>
            <span className={p.sun}>
              <i />
            </span>
          </span>
          <Cards step={step} live={live} />
          <div className={p.foot}>
            <Ticks id={ID} labels={LABELS} step={step} />
            <div className={p.toggle} role="group" aria-label="Show the problems as">
              {(Object.keys(MODES) as Mode[]).map((m) => (
                <button key={m} type="button" aria-pressed={m === mode} onClick={() => setMode(m)}>
                  {F.modes[m]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
