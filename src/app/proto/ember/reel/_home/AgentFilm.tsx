"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowIcon } from "../../_components/icons";
import AgentClips from "./agent/Clips";
import AgentScenes from "./agent/Scenes";
import { AGENT_FILM as F, LINKS } from "./copy";
import Shot from "./Shot";
import a from "./home.module.css";
import p from "./problems.module.css";

/* The two ways to watch the five problems. Each is one self-contained
   component around the shared carousel; to settle on one, delete the other
   component, this map and the toggle below. */
const MODES = { video: AgentClips, scenes: AgentScenes } as const;
type Mode = keyof typeof MODES;

/**
 * Scene 01: Growmerce Agent, by way of the five problems it is for:
 *   1  Too many results
 *   2  Filters fail
 *   3  Choosing is exhausting
 *   4  The store doesn't speak your language
 *   5  No one to ask
 * They turn past as a carousel, and after the fifth one line lands: someone
 * to ask. How it answers is on the Agent's own page.
 */
export default function AgentFilm() {
  const [mode, setMode] = useState<Mode>("video");
  const Cards = MODES[mode];
  const [before, accent, after] = F.headline;
  return (
    <section id="sc-agent" className={p.agent} data-em-tone="bone">
      <div className={p.stage}>
        <Shot className={`${p.hd} ${a.cut}`}>
          <div className={p.row}>
            <h2 className={p.kick}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/r2/reel/agent/growmerce-agent-icon.png" alt="" width={512} height={512} loading="lazy" />
              {F.name}
            </h2>
            <p className={`${p.wo} ${p.fade}`}>Without {F.name}</p>
          </div>
          <p className={p.head}>
            <span className={p.fade}>
              {before} <em>{accent}</em>
              {after}
            </span>
          </p>
          <div className={p.toggle} role="group" aria-label="Show the problems as">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button key={m} type="button" aria-pressed={m === mode} onClick={() => setMode(m)}>
                {F.modes[m]}
              </button>
            ))}
          </div>
        </Shot>
        <Link href={LINKS.agent} className={p.cta}>
          {F.cta}
          <ArrowIcon />
        </Link>
        <Cards key={mode} />
      </div>
    </section>
  );
}
