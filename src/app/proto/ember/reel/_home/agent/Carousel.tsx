"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useOnScreen, useReducedMotion } from "../../../_components/hooks";
import { AGENT_FILM as F, PLUSH } from "../copy";
import Steps from "../Steps";
import a from "../home.module.css";
import p from "../problems.module.css";

/** What a card is told about itself: whether it faces the visitor, whether it should be moving, and how to hand over to the next one. */
export type CardState = { active: boolean; playing: boolean; next: () => void };

const N = F.problems.length;
/** How long the payoff holds before the five come round again. */
const PAYOFF_MS = 4600;

/**
 * The carousel both modes share: the five problems as cards turning past in
 * depth (one centred, the rest falling away to the sides), and after the
 * fifth a payoff that is not a card at all: the sun comes up, the assistant
 * rises in front of it and one line lands. What is on a card is the mode's
 * business (`children`); so is how long a card holds, unless it gives a
 * `dwell` in ms, in which case the carousel keeps the time.
 *
 * It only runs in the middle of the screen, and not at all with reduced
 * motion until asked: the buttons, a swipe, or a tap on a side card step it.
 */
export default function Carousel({ kind, dwell, children }: { kind: "clips" | "scenes"; dwell?: number; children: (i: number, state: CardState) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useOnScreen(ref, "-25% 0px -25% 0px");
  const reduced = useReducedMotion();
  /* 0 … N-1 is a problem, N is the payoff. */
  const [k, setK] = useState(0);
  /* Paused or playing once the visitor has said so; until then, reduced motion decides. */
  const [held, setHeld] = useState<boolean | null>(null);
  const paused = held ?? reduced;
  const playing = live && !paused;
  const next = useCallback(() => setK((v) => (v + 1) % (N + 1)), []);
  const prev = useCallback(() => setK((v) => (v + N) % (N + 1)), []);

  const wait = k === N ? PAYOFF_MS : dwell;
  useEffect(() => {
    if (!playing || !wait) return;
    const t = setTimeout(next, wait);
    return () => clearTimeout(t);
  }, [playing, wait, k, next]);

  const swipeFrom = useRef<number | null>(null);

  return (
    <div ref={ref} className={p.car} data-kind={kind} data-pay={k === N ? "" : undefined} data-live={live ? "" : undefined}>
      <span className={p.sun} aria-hidden>
        <i />
      </span>
      <ol
        className={p.flow}
        onTouchStart={(e) => {
          swipeFrom.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - (swipeFrom.current ?? e.changedTouches[0].clientX);
          swipeFrom.current = null;
          if (Math.abs(dx) > 44) (dx < 0 ? next : prev)();
        }}
      >
        {F.problems.map((pr, i) => (
          <li key={pr.title} className={p.card} data-p={k === N ? "out" : Math.max(-3, Math.min(3, i - k))} style={{ "--i": i } as CSSProperties} aria-current={i === k ? "true" : undefined} aria-hidden={i === k ? undefined : true} onClick={i === k ? undefined : () => setK(i)}>
            {children(i, { active: i === k, playing: playing && i === k, next })}
          </li>
        ))}
      </ol>
      <div className={p.pay} aria-hidden={k !== N}>
        <p className={p.payLabel}>{F.payoff.label}</p>
        <p className={p.payLine}>{F.payoff.line}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={p.payPlush} src={`${PLUSH}/p-wave.webp`} alt="" width={900} height={900} loading="lazy" decoding="async" />
      </div>
      <Steps label="Step through the problems" at={k < N ? `${k + 1} / ${N}` : undefined} paused={!playing} onPrev={prev} onNext={next} onPause={() => setHeld(playing)} />
      {/* Says where the carousel is, but only when the visitor is stepping it: a running carousel does not talk over the reader. */}
      <p className={a.sr} aria-live={playing ? "off" : "polite"}>
        {k < N ? `Problem ${k + 1} of ${N}: ${F.problems[k].title}` : `${F.payoff.label}: ${F.payoff.line}`}
      </p>
    </div>
  );
}
