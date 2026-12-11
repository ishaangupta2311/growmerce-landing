"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { IMG } from "@/app/(site)/_components/assets";
import { href } from "@/app/(site)/_components/data";
import { useOnScreen, useReducedMotion, useScrollProgress } from "@/app/(site)/_components/hooks";
import PhotoPhone from "@/app/(site)/_components/PhotoPhone";
import { HERO_ASKS, LINKS } from "./copy";
import { MicIcon, Wave } from "./bits";
import a from "../a.module.css";

const PLUSH = "/r2/reel/plush";

/**
 * The title card. A hand holds a phone up against a low sun; on the phone,
 * somebody is finally at the counter: the plush shop assistant, listening to
 * what the shopper says. The sun and the hand drift apart as you scroll away.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const shot = useRef<HTMLDivElement>(null);
  const live = useOnScreen(shot, "80px");
  const onScroll = useCallback((p: number) => root.current?.style.setProperty("--p", p.toFixed(4)), []);
  useScrollProgress(root, "leave", onScroll);
  const hand = IMG.handPhone;
  return (
    <section ref={root} id="sc-title" className={a.hero} data-em-tone="bone" data-live={live ? "" : undefined}>
      <div className={a.heroIn}>
        <div className={a.heroCopy}>
          <p className={a.slate}>
            <i className={a.rec} aria-hidden />
            <span>Growmerce · AI for online stores</span>
          </p>
          <h1 className={a.h1}>
            Every shop needs <em>someone</em> at the counter.
          </h1>
          <p className={a.lede}>Growmerce builds that someone, out of AI.</p>
          <div className={a.ctas}>
            <Link href={href.contact} className={a.pill}>
              Get early access
            </Link>
            <a href="#sc-nobody" className={a.cue}>
              Play the reel <i aria-hidden>↓</i>
            </a>
          </div>
        </div>
        <div ref={shot} className={a.heroShot}>
          <div className={a.sun} aria-hidden />
          <PhotoPhone className={a.hand} src={hand.src} width={hand.w} height={hand.h} corners={hand.corners} screen="#fd571e" radius={38} screenWidth={270} eager alt="A hand holding up a phone. On its screen, a little plush shop assistant is listening.">
            <CallScreen live={live} />
          </PhotoPhone>
          <div className={a.finder} aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </div>
          <p className={a.timecode} aria-hidden>
            <i className={a.rec} />
            <Timecode live={live} />
          </p>
          {/* The two tools, on glass, so the first frame already says "a company with tools". */}
          <ul className={a.cast}>
            <li>
              <Link href={LINKS.agent} className={a.castRow}>
                <span className={a.castFace}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${PLUSH}/e-happy.webp`} alt="" width={900} height={900} />
                </span>
                <span className={a.castName}>Growmerce Agent</span>
                <span className={a.tag}>Soon</span>
              </Link>
            </li>
            <li>
              <Link href={LINKS.growsearch} className={a.castRow}>
                <span className={a.castIcon}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={IMG.icons.search} alt="" width={384} height={384} />
                </span>
                <span className={a.castName}>Growsearch</span>
                <span className={a.tagLive}>Live</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

const FACES = ["happy", "talk", "wink"] as const;

/**
 * The phone's screen: the assistant on a call. The shopper's words land one
 * at a time while it listens, then it answers (the face changes), then the
 * next ask. State lives here so a tick re-renders the screen only.
 */
function CallScreen({ live }: { live: boolean }) {
  const reduced = useReducedMotion();
  const [beat, setBeat] = useState(0); // even: listening, odd: talking
  useEffect(() => {
    if (!live || reduced) return;
    const t = window.setTimeout(() => setBeat((b) => (b + 1) % (HERO_ASKS.length * 2)), beat % 2 ? 1700 : 2900);
    return () => window.clearTimeout(t);
  }, [beat, live, reduced]);
  const ask = Math.floor(beat / 2);
  const talking = beat % 2 === 1;
  const face = talking ? (ask === HERO_ASKS.length - 1 ? "wink" : "talk") : "happy";
  return (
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
          <b>Shop assistant</b>
          <span>{talking ? "Talking…" : "Listening…"}</span>
        </span>
        <Wave className={a.callWave} on={!talking} />
      </div>
      <p key={ask} className={a.callAsk}>
        <span className={a.sr}>A shopper says: </span>
        {`“${HERO_ASKS[ask]}”`.split(" ").map((w, i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}>
            {w}
          </span>
        ))}
      </p>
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
