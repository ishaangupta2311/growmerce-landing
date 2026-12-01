"use client";

import { useRef } from "react";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { IMG } from "../../../_components/assets";
import { useOnScreen } from "../../../_components/hooks";
import PhotoPhone from "../../../_components/PhotoPhone";
import { InstallPill, TextLink } from "../../../_components/ui";
import { notes } from "../../../v3/_components/reel";
import Screen from "../../../v3/_components/Screen";
import { MadeBy, Slate, Status } from "../../_tools/bits";
import { COST, HERO, HERO_QUERIES, SEARCHES } from "./copy";
import t from "../../_tools/tools.module.css";
import g from "../growsearch.module.css";

/**
 * The opening shot, in daylight: a shopper's phone held up against a low
 * sun. The phone types real searches into the demo engine; the glass card
 * beside it says, in plain words, what was understood.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(ref, "80px");
  return (
    <section ref={ref} className={t.hero} data-em-tone="bone" data-live={onScreen ? "on" : "off"}>
      <div className={t.heroLight} aria-hidden />
      <div className={t.heroIn}>
        <div className={t.heroCopy}>
          <Slate rec>
            Growsearch <Status live>Live on Shopify</Status>
          </Slate>
          <h1 className={t.h1}>
            Search that gets what shoppers <em>mean.</em>
          </h1>
          <p className={t.lede}>{HERO.line}</p>
          <div className={t.ctas}>
            <InstallPill tone="ink" />
            <TextLink href={`#${COST.id}`}>From $49 a month</TextLink>
          </div>
        </div>
        <div className={g.heroShot}>
          <HandPhone paused={!onScreen} />
        </div>
      </div>
      <div className={t.heroFoot}>
        <a href={`#${SEARCHES[0].id}`} className={t.cue}>
          <span>{HERO.cue}</span>
          <i aria-hidden>↓</i>
        </a>
        <MadeBy />
      </div>
    </section>
  );
}

/* The typing state lives here so a keystroke re-renders the phone and its
   card, never the headline beside them. */
function HandPhone({ paused }: { paused: boolean }) {
  const { state } = useDemoSearch({ samples: HERO_QUERIES, paused, log: false, dwell: 3800 });
  const o = state.outcome;
  const read = o && state.phase === "ai" ? notes(o) : [];
  const hand = IMG.handPhone;
  return (
    <>
      <PhotoPhone className={g.hand} src={hand.src} width={hand.w} height={hand.h} corners={hand.corners} screen={hand.screen} radius={38} screenWidth={270} eager alt="A hand holding up a phone that is searching an online store">
        <Screen outcome={o} input={state.input} typing={state.phase === "typing"} />
      </PhotoPhone>
      <div className={g.heard} aria-hidden>
        <p className={g.heardK}>
          <i className={t.rec} />
          Understood
        </p>
        {read.length ? (
          <ul key={o?.query} className={g.heardList}>
            {read.map((n, i) => (
              <li key={n.label} style={{ animationDelay: `${i * 90}ms` }}>
                <b>{n.label}</b>
                {n.text}
              </li>
            ))}
            <li style={{ animationDelay: `${read.length * 90}ms` }}>
              <b>Found</b>
              {o?.products.length} in stock
            </li>
          </ul>
        ) : (
          <p className={g.heardWait}>Reading…</p>
        )}
      </div>
    </>
  );
}
