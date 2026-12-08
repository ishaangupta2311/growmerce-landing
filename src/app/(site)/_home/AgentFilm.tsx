"use client";

import { useOnScreen } from "../_components/hooks";
import AgentProblems from "./agent/Clips";
import { AGENT_FILM as F } from "./copy";
import { Count, Identity, Marks, Problem, Ticks, useStep } from "./steps";
import Sun from "./Sun";
import p from "./problems.module.css";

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
            <Count step={step} count={N} />
            <ol className={p.now}>
              {F.problems.map((pr, i) => (
                <li key={pr.title} data-on={i === step ? "" : undefined} aria-hidden={i !== step || undefined}>
                  <Problem i={i} title={pr.title} accent={pr.accent} />
                </li>
              ))}
            </ol>
          </div>
          {/* The end card's small sun. It goes out as the scene starts to leave, so the big one is the only one on its way down.
              Here, not in the cards, so SunTravel finds it once. */}
          <span className={p.sunOut} data-sun-with="2" aria-hidden>
            <span className={p.sun}>
              <i />
            </span>
          </span>
          <AgentProblems step={step} live={live} />
          <div className={p.foot} data-sun-with="1">
            <Ticks id={ID} labels={LABELS} step={step} />
          </div>
        </div>
        <span className={p.sill} data-sun-with="2" aria-hidden />
      </div>
    </section>
  );
}
