"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { search } from "@/components/proto/search-engine";
import { IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { useOnScreen, useReducedMotion } from "../../../../(site)/_components/hooks";
import { PhoneScreen } from "../../_components/Phone";
import PhotoPhone from "../../../../(site)/_components/PhotoPhone";
import { TextLink } from "../../../../(site)/_components/ui";
import s from "../../../../(site)/_components/ember.module.css";
import { SKILLS } from "./copy";
import Em from "./Em";
import v from "../v2.module.css";

/** How long each skill holds the phone while the section plays itself. */
const HOLD = 4600;

/**
 * Growsearch, the first app, in one phone. Three things it does, each a row;
 * the phone shows the real answer to a real query for the row that is on.
 * It plays through them while it is on screen, and stops for good the moment
 * the reader picks a row themselves.
 */
export default function Meet() {
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(false);
  const playing = onScreen && !reduced && !picked;
  const outcomes = useMemo(() => SKILLS.map((k) => search(k.query)), []);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setAt((i) => (i + 1) % SKILLS.length), HOLD);
    return () => window.clearTimeout(t);
  }, [playing, at]);

  return (
    <section id="growsearch" className={`${s.inkSec} ${s.secPad} ${s.anchor} ${v.meet}`} data-em-tone="ink">
      <div ref={ref} className={`${s.wrap} ${v.split} ${v.splitMeet}`}>
        {/* One column on wide screens. On a phone its three parts become rows of
            the grid, so the phone can sit between the headline and the rows
            that drive it. */}
        <div className={v.meetText}>
          <div className={v.meetHead}>
            <p className={s.kicker}>02 / Our first app · Live on Shopify</p>
            <h2 className={v.h2}>
              Growsearch. Search that <Em tone="warm">gets it.</Em>
            </h2>
          </div>
          <ul className={v.tabs}>
            {SKILLS.map((k, i) => {
              const on = i === at;
              return (
                <li key={k.title}>
                  <button
                    type="button"
                    className={`${v.tab} ${on ? v.tabOn : ""} ${on && playing ? v.tabPlaying : ""}`}
                    aria-pressed={on}
                    onClick={() => {
                      setAt(i);
                      setPicked(true);
                    }}
                  >
                    <i className={v.tabBar} aria-hidden />
                    <span className={v.tabNum}>0{i + 1}</span>
                    {k.title}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={v.meetCta}>
            <TextLink href={href.growsearch}>See Growsearch</TextLink>
          </div>
        </div>

        <div className={v.phoneStage}>
          <div className={v.glow} aria-hidden />
          <div className={s.phoneShadow}>
            <div className={s.phoneCrop}>
              <PhotoPhone className={s.photoPhone} src={IMG.phoneFrame.src} width={IMG.phoneFrame.w} height={IMG.phoneFrame.h} corners={IMG.phoneFrame.corners} screen={IMG.phoneFrame.screen} radius={52} screenWidth={330}>
                <div key={at} className={v.screenSwap} aria-live="polite">
                  <PhoneScreen outcome={outcomes[at]} chips />
                </div>
              </PhotoPhone>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
