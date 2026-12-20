"use client";

import { PLUSH, Slate } from "../../_tools/bits";
import EarlyAccess from "../../_tools/EarlyAccess";
import { useScene } from "../../_tools/hooks";
import { CREW, CTA, HERO, SCENES, SOURCE, TOOL, type Col } from "./copy";
import Project from "./Project";
import g from "../growwork.module.css";

/* The board at work: the homepage gets done, then the launch email is picked up. Then it rests. */
const BEATS = [1900, 1500] as const;
const MOVES: Partial<Record<string, Col>>[] = [{}, { homepage: 2 }, { homepage: 2, email: 1 }];

/**
 * The title card: the crew in front of its board, against the same low sun as
 * the Agent's. Two tasks move along once, so it is plain what is being looked at.
 */
export default function Hero() {
  const { ref, beat, attrs } = useScene(BEATS);
  return (
    <section ref={ref} className={g.hero} data-em-tone="bone" data-live={attrs["data-live"]}>
      <div className={g.heroIn}>
        <div className={g.heroCopy}>
          <Slate>{TOOL} · Early access</Slate>
          <h1 className={`${g.h1} ${g.accent}`}>
            Everyone knows what’s <em>next</em>.
          </h1>
          <p className={g.lede}>{HERO.line}</p>
          <div className={g.heroCtas}>
            <EarlyAccess tool={TOOL} source={SOURCE}>
              {CTA}
            </EarlyAccess>
            <a className={g.more} href={`#${SCENES.views.id}`}>
              {HERO.more}
            </a>
          </div>
        </div>
        <div className={g.shot} role="img" aria-label="A project board with three columns, To do, Doing and Done. Four plush teammates stand in front of it.">
          <div className={g.sun} />
          <div className={g.board}>
            <Project view="Board" moved={MOVES[beat]} />
          </div>
          <Crew eager />
        </div>
      </div>
    </section>
  );
}

/** The crew, shoulder to shoulder. */
export function Crew({ eager = false }: { eager?: boolean }) {
  return (
    <div className={g.crew} aria-hidden>
      {CREW.map((w) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={w} src={`${PLUSH}/role/team-${w}.webp`} alt="" width={900} height={900} loading={eager ? "eager" : "lazy"} />
      ))}
    </div>
  );
}
