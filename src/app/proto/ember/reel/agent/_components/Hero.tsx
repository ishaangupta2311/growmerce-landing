"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { IMG } from "../../../_components/assets";
import { CheckIcon } from "../../../_components/icons";
import { useOnScreen, useReducedMotion, useScrollProgress } from "../../../_components/hooks";
import PhotoPhone from "../../../_components/PhotoPhone";
import { MadeBy, PLUSH, PillLink, REEL, Slate, Status } from "../../_tools/bits";
import { ASSISTANT, CAN, HERO, HERO_ASKS, SCENES } from "./copy";
import t from "../../_tools/tools.module.css";
import a from "../agent.module.css";

/**
 * The title card, and the one hand-and-phone shot on the whole site. A hand
 * holds a phone up against a low sun; on the phone, somebody is finally at
 * the counter: the plush shop assistant, listening to what the shopper says.
 * The sun and the hand drift apart as you scroll away.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const live = useOnScreen(root, "80px");
  const onScroll = useCallback((p: number) => root.current?.style.setProperty("--p", p.toFixed(4)), []);
  useScrollProgress(root, "leave", onScroll);
  return (
    <section ref={root} className={a.hero} data-em-tone="bone" data-live={live ? "on" : "off"}>
      <div className={a.heroIn}>
        <div className={a.heroCopy}>
          <Slate rec>
            Growmerce Agent <Status>Launching soon</Status>
          </Slate>
          <h1 className={a.heroH1}>
            Every shop needs <em>someone</em> at the counter.
          </h1>
          <p className={a.heroLede}>{HERO.line}</p>
          <div className={a.heroCtas}>
            <PillLink href={REEL.earlyAccess}>{HERO.cta}</PillLink>
            <a href={`#${SCENES.tap.id}`} className={a.heroCue}>
              {HERO.cue} <i aria-hidden>↓</i>
            </a>
          </div>
          <MadeBy className={a.heroHome} />
        </div>
        <Shot live={live} />
      </div>
    </section>
  );
}

const FACES = ["happy", "talk", "wink"] as const;

/**
 * The shot: sun, hand, phone, framing marks, and one glass card. The call on
 * the phone is a short loop: the shopper's words land one at a time while the
 * assistant listens, then it answers (its face changes, and the card ticks
 * what it just did), then the next ask. The clock stops off screen.
 */
function Shot({ live }: { live: boolean }) {
  const reduced = useReducedMotion();
  const [beat, setBeat] = useState(0); // even: listening, odd: talking
  useEffect(() => {
    if (!live || reduced) return;
    const id = window.setTimeout(() => setBeat((b) => (b + 1) % (HERO_ASKS.length * 2)), beat % 2 ? 1700 : 2900);
    return () => window.clearTimeout(id);
  }, [beat, live, reduced]);
  const ask = Math.floor(beat / 2);
  const talking = beat % 2 === 1;
  const face = talking ? (ask === HERO_ASKS.length - 1 ? "wink" : "talk") : "happy";
  const hand = IMG.handPhone;
  return (
    <div className={a.heroShot}>
      <div className={a.sun} aria-hidden />
      <PhotoPhone className={a.hand} src={hand.src} width={hand.w} height={hand.h} corners={hand.corners} screen="#fd571e" radius={38} screenWidth={270} eager alt="A hand holding up a phone. On its screen, a little plush shop assistant is listening.">
        <div className={a.call}>
          {FACES.map((f) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={f} className={a.callFace} data-show={f === face ? "" : undefined} src={`${PLUSH}/orange/r-closeup-${f}.webp`} alt="" width={720} height={1280} />
          ))}
          <div className={a.callPill}>
            <span className={a.callMic}>
              <MicIcon />
            </span>
            <span className={a.callWho}>
              <b>{ASSISTANT}</b>
              <span>{talking ? "Talking…" : "Listening…"}</span>
            </span>
            <span className={a.callWave} data-on={talking ? undefined : ""} aria-hidden>
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <p key={ask} className={a.callAsk}>
            <span className={t.sr}>A shopper says: </span>
            {`“${HERO_ASKS[ask]}”`.split(" ").map((w, i) => (
              <span key={i} style={{ "--i": i } as CSSProperties}>
                {w}
              </span>
            ))}
          </p>
        </div>
      </PhotoPhone>
      <div className={a.heroFinder} aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </div>
      <p className={a.timecode} aria-hidden>
        <i className={t.rec} />
        <Timecode live={live} />
      </p>
      {/* What it does, on glass: one row per ask. A row lights while the assistant answers that ask. */}
      <ul className={a.can} aria-label="What it does">
        {CAN.map((c, i) => (
          <li key={c} data-on={talking && i === ask ? "" : undefined}>
            <i aria-hidden>
              <CheckIcon />
            </i>
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A running film timecode, written straight to the DOM twelve times a second while the shot is on screen. */
function Timecode({ live }: { live: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!live || reduced) return;
    const t0 = performance.now();
    const pad = (n: number) => String(n).padStart(2, "0");
    const id = window.setInterval(() => {
      const f = Math.floor(((performance.now() - t0) / 1000) * 24);
      if (el.current) el.current.textContent = `00:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
    }, 83);
    return () => window.clearInterval(id);
  }, [live, reduced]);
  return <span ref={el}>00:00:00:00</span>;
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </svg>
  );
}
