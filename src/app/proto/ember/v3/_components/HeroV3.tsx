"use client";

import { useRef } from "react";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { useOnScreen } from "../../../../(site)/_components/hooks";
import PhotoPhone from "../../../../(site)/_components/PhotoPhone";
import { InstallPill, TextLink } from "../../../../(site)/_components/ui";
import { HERO_QUERIES } from "../../../../(site)/_components/screen/copy";
import { notes } from "../../../../(site)/_components/screen/reel";
import Screen from "../../../../(site)/_components/screen/Screen";
import v from "../../../../(site)/_components/screen/v3.module.css";

/**
 * The opening shot: a dark room, one warm light, and a shopper's phone held
 * up to it. The phone types real searches into the demo engine; the glass
 * card beside it says, in plain words, what was understood. No 3D here: the
 * page's one WebGL canvas is the G in the studio scene further down.
 */
export default function HeroV3() {
  const phone = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(phone, "80px");
  return (
    <section className={v.hero} data-em-tone="ink">
      <div className={v.heroLight} aria-hidden />
      <div className={v.heroIn}>
        <div className={v.heroCopy}>
          <p className={v.slate}>
            <i className={v.rec} aria-hidden />
            Growmerce · Apps for online stores
          </p>
          <h1 className={v.h1}>
            Your shoppers know <em>what they want.</em>
          </h1>
          <p className={v.lede}>Growmerce makes apps that help them find it. The first is Growsearch: a search bar that understands how people really type.</p>
          <div className={v.ctas}>
            <InstallPill />
            <TextLink href={href.growsearch}>See Growsearch</TextLink>
          </div>
        </div>
        <div ref={phone} className={v.heroShot}>
          <HandPhone paused={!onScreen} />
        </div>
      </div>
      <a href="#scene-typo" className={v.cue}>
        <span>Four real searches</span>
        <i aria-hidden>↓</i>
      </a>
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
      <PhotoPhone className={v.hand} src={hand.src} width={hand.w} height={hand.h} corners={hand.corners} screen={hand.screen} radius={38} screenWidth={270} eager alt="A hand holding up a phone that is searching an online store">
        <Screen outcome={o} input={state.input} typing={state.phase === "typing"} />
      </PhotoPhone>
      <div className={v.heard} aria-hidden>
        <p className={v.heardK}>Understood</p>
        {read.length ? (
          <ul key={o?.query} className={v.heardList}>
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
          <p className={v.heardWait}>Listening…</p>
        )}
      </div>
    </>
  );
}
