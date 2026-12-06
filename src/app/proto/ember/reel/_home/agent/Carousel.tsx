"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowIcon } from "../../../_components/icons";
import { AGENT_FILM as F, LINKS, PLUSH } from "../copy";
import p from "../problems.module.css";

const N = F.problems.length;

/**
 * The carousel both modes share: the five problems as cards turning past in
 * depth (one centred, the rest falling away to the sides), one place per
 * step of the scroll, and after the fifth an end that is not a card at all:
 * the sun comes up, the assistant stands in front of it, one line lands,
 * and the link to the Agent's own page. `step` is 0 … 4 for a problem and 5
 * for the end. What is on a card is the mode's business (`children`).
 */
export default function Carousel({ step, children }: { step: number; children: (i: number, active: boolean) => ReactNode }) {
  const end = step >= N;
  return (
    <div className={p.car}>
      {/* The end card's small sun goes out as the scene starts to leave, so the big one is the only one on its way down. */}
      <span className={p.sunOut} data-sun-with="2" aria-hidden>
        <span className={p.sun}>
          <i />
        </span>
      </span>
      <ol className={p.flow}>
        {F.problems.map((pr, i) => (
          <li key={pr.title} className={p.card} data-p={end ? "out" : Math.max(-3, Math.min(3, i - step))} style={{ "--i": i } as CSSProperties} aria-hidden={i !== step || undefined}>
            {children(i, i === step)}
          </li>
        ))}
      </ol>
      <div className={p.pay} aria-hidden={!end}>
        <p className={p.endLine}>{F.payoff.line}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={p.payPlush} src={`${PLUSH}/p-wave.webp`} alt="" width={900} height={900} loading="lazy" decoding="async" />
        <div className={p.endCta}>
          <Link href={LINKS.agent} className={p.cta} tabIndex={end ? undefined : -1}>
            {F.cta}
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </div>
  );
}
