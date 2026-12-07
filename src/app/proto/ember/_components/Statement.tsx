"use client";

import { useMemo } from "react";
import { search } from "@/components/proto/search-engine";
import { IMG } from "../../../(site)/_components/assets";
import BrightenText from "./BrightenText";
import { href } from "../../../(site)/_components/data";
import { Phone, PhoneScreen } from "./Phone";
import PhotoPhone from "../../../(site)/_components/PhotoPhone";
import Reveal from "./Reveal";
import { TextLink } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/** Nebula's dark section: the statement left, the phone right. */
export default function Statement() {
  const outcome = useMemo(() => search("something warm for a rainy commute"), []);
  const screen = <PhoneScreen outcome={outcome} chips />;
  return (
    <section className={`${s.inkSec} ${s.secPad} ${s.stSec}`} data-em-tone="ink">
      <div className={`${s.wrap} ${s.stGrid}`}>
        <div>
          <p className={s.kicker}>02 / Growsearch</p>
          <BrightenText as="h2" className={s.stText} text="Shoppers don't search in keywords. They ask in sentences." />
          <div className={s.stCta}>
            <TextLink href={href.growsearch}>See Growsearch</TextLink>
          </div>
        </div>
        <Reveal className={s.phoneWrap}>
          {IMG.lightLeak.has ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={IMG.lightLeak.src} alt="" className={s.leakImg} loading="lazy" width={IMG.lightLeak.w} height={IMG.lightLeak.h} />
          ) : (
            <div className={s.leak} aria-hidden />
          )}
          {IMG.phoneFrame.has ? (
            /* The shadow lives on the wrapper, outside the crop, so it follows the faded phone instead of being cut square. */
            <div className={s.phoneShadow}>
              <div className={s.phoneCrop}>
                <PhotoPhone className={s.photoPhone} src={IMG.phoneFrame.src} width={IMG.phoneFrame.w} height={IMG.phoneFrame.h} corners={IMG.phoneFrame.corners} screen={IMG.phoneFrame.screen} radius={52} screenWidth={330}>
                  {screen}
                </PhotoPhone>
              </div>
            </div>
          ) : (
            <Phone>{screen}</Phone>
          )}
        </Reveal>
      </div>
    </section>
  );
}
