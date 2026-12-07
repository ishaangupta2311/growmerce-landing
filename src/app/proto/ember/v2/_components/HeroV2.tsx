"use client";

import { useMemo, useRef } from "react";
import { search } from "@/components/proto/search-engine";
import { SCULPT_IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import FitWord from "../../_components/FitWord";
import { useMediaQuery, useReducedMotion, useScrollProgress } from "../../../../(site)/_components/hooks";
import Sculpture from "../../_components/Sculpture";
import { BarLine, Chips, InstallPill, Meta, TextLink, Thumb, money } from "../../../../(site)/_components/ui";
import s from "../../../../(site)/_components/ember.module.css";
import Em from "./Em";
import v from "../v2.module.css";

/**
 * The same poster and the same ceramic G as the first Ember home, saying what
 * Growmerce does in one line. The headline, the two actions and the G are the
 * whole fold; two glass cards show the product working instead of describing
 * it. The four ribbon buttons are gone: the G still turns with the pointer
 * and the scroll, and the page's only WebGL canvas is still this one.
 */
export default function HeroV2() {
  const ref = useRef<HTMLElement>(null);
  const progress = useScrollProgress(ref, "leave");
  const placed = useMediaQuery("(min-width: 1000px)");
  const reduced = useReducedMotion();
  const live = placed && !reduced;
  const asked = useMemo(() => search("linen shirt but not white"), []);
  const typo = useMemo(() => search("hedphones for the train"), []);
  const fixed = typo.products[0];

  return (
    <section ref={ref} className={`${s.poster} ${s.hero}`} data-em-tone="poster">
      <div className={s.heroIn}>
        <div className={s.heroStage}>
          <div className={s.heroTop}>
            <Meta className={`${s.hMeta} ${s.hMetaA}`} k="Growmerce" v="Apps for online stores" />
            <Meta className={`${s.hMeta} ${s.hMetaB} ${s.placedOnly}`} k="First app" v="Growsearch" />
            <Meta className={`${s.hMeta} ${s.hMetaC}`} k="Platform" v="Shopify · live" right />
          </div>
          <h1 className={s.h1}>
            Apps that help
            <br />
            your store <Em>sell.</Em>
          </h1>
          <div className={v.heroSide}>
            <p className={v.heroLede}>Growmerce builds smart apps for online stores. Our first, Growsearch, helps shoppers find what they want, even when they misspell it.</p>
            <div className={v.heroCtas}>
              <InstallPill />
              <TextLink href={href.growsearch}>See Growsearch</TextLink>
            </div>
          </div>

          <div className={s.heroArt}>
            <FitWord text="GROWMERCE" className={s.wordmark} inset={8} />
            <div className={s.sculpt}>
              {live ? (
                <Sculpture progress={progress} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={SCULPT_IMG.src} alt="A cream ceramic Growmerce G wrapped in a vermilion ribbon" className={s.sculptImg} width={SCULPT_IMG.w} height={SCULPT_IMG.h} fetchPriority="high" />
              )}
            </div>
          </div>

          <div className={s.heroCard}>
            <div className={s.cardK}>
              <i className={s.cardDot} />A shopper typed
            </div>
            <BarLine query={asked.query} count={`${asked.products.length} matches`} />
            <div className={s.thumbs}>
              {asked.products.slice(0, 4).map((p) => (
                <Thumb key={p.id} product={p} />
              ))}
            </div>
          </div>

          {fixed ? (
            <div className={v.heroCard2}>
              <div className={s.cardK}>
                <i className={s.cardDot} />
                Typo? Fixed.
              </div>
              <Chips chips={typo.chips.filter((c) => c.kind === "fix")} className={v.heroFix} />
              <div className={v.heroFound}>
                <Thumb product={fixed} />
                <div>
                  <b>{fixed.name}</b>
                  <span>{money(fixed.price)}</span>
                </div>
              </div>
            </div>
          ) : null}

          <div className={`${s.meta} ${s.scrollCue} ${s.placedOnly}`}>
            <b>Scroll</b>
            <span aria-hidden>↓</span>
          </div>
        </div>
      </div>
    </section>
  );
}
