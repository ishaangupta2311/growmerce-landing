"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { search } from "@/components/proto/search-engine";
import { SCULPT_IMG } from "../../../(site)/_components/assets";
import FitWord from "./FitWord";
import { useMediaQuery, useReducedMotion, useScrollProgress } from "../../../(site)/_components/hooks";
import { BarsIcon, ChatIcon, SearchIcon, WaveIcon } from "../../../(site)/_components/icons";
import { RIBBON_WORDS, TOOLS } from "../../../(site)/_components/data";
import Sculpture, { type SculptTool } from "./Sculpture";
import { BarLine, Meta, Thumb } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

const ICON = { search: SearchIcon, assistant: ChatIcon, analytics: BarsIcon, voice: WaveIcon } as const;

/**
 * The poster. One DOM for every width: from 1000px each piece is placed on
 * the 1440 grid and the composition scales as one (container units); below
 * that the same pieces run in flow, headline first, the rendered G at 92vw.
 *
 * The live scene exists only on the placed poster with motion allowed. There
 * the four round glass buttons turn the ribbon (pressing the active one again
 * re-targets it), a click on a word of the ribbon opens that tool, and the
 * scene's own keyboard buttons, shown once focus reaches them, do the same
 * for keyboard users. Everywhere else the slot holds Astra's rendered poster
 * and the four controls are plain links to each tool.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const progress = useScrollProgress(ref, "leave");
  const placed = useMediaQuery("(min-width: 1000px)");
  const reduced = useReducedMotion();
  const live = placed && !reduced;
  const [tool, setTool] = useState<SculptTool>("search");
  const [pressKey, setPressKey] = useState(0);
  const router = useRouter();
  const turn = (t: SculptTool) => {
    setTool(t);
    setPressKey((k) => k + 1);
  };
  /* A click on the ribbon itself: select, then go where that tool lives. */
  const chosen = (t: SculptTool) => {
    setTool(t);
    const to = TOOLS.find((x) => x.key === t)?.href;
    if (to) router.push(to);
  };

  return (
    <section ref={ref} className={`${s.poster} ${s.hero}`} data-em-tone="poster">
      <div className={s.heroIn}>
        <div className={s.heroStage}>
          <div className={s.heroTop}>
            <Meta className={`${s.hMeta} ${s.hMetaA}`} k="Growmerce" v="Ecommerce AI studio" />
            <Meta className={`${s.hMeta} ${s.hMetaB} ${s.placedOnly}`} k="Lineup" v="Four tools" />
            <Meta className={`${s.hMeta} ${s.hMetaC}`} k="Platform" v="Shopify · live" right />
          </div>
          <h1 className={s.h1}>
            The high street
            <br />
            of AI tools.
          </h1>
          <p className={s.heroLede}>Growmerce builds AI tools that plug into online stores. Growsearch is live; the rest are on the way.</p>
          <Meta className={`${s.hMetaMid} ${s.hMeta01} ${s.placedOnly}`} k="01 — Growsearch" v="Live" />
          <Meta className={`${s.hMetaMid} ${s.hMeta02} ${s.placedOnly}`} k="02 — Assistant" v="Soon" right />

          <div className={s.heroArt}>
            <FitWord text="GROWMERCE" className={s.wordmark} inset={8} />
            <div className={s.sculpt}>
              {live ? (
                <Sculpture progress={progress} tool={tool} pressKey={pressKey} onSelect={chosen} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={SCULPT_IMG.src} alt="A cream ceramic Growmerce G wrapped in a vermilion ribbon printed with the tool lineup" className={s.sculptImg} width={SCULPT_IMG.w} height={SCULPT_IMG.h} fetchPriority="high" />
              )}
            </div>
          </div>
          <div className={`${s.marquee} ${s.flowOnly}`} aria-hidden>
            <div className={s.marqueeIn}>
              {[0, 1].map((k) => (
                <span key={k}>{RIBBON_WORDS.join(" · ")} ·</span>
              ))}
            </div>
          </div>

          <HeroCard />

          <div className={s.btns}>
            {TOOLS.map((t) => {
              const Icon = ICON[t.key];
              const on = live && tool === t.key;
              const cls = `${s.rb} ${on ? s.rbOn : ""}`;
              const inner = (
                <>
                  <Icon />
                  <span className={s.rbText}>{t.name}</span>
                </>
              );
              return live ? (
                <button key={t.key} type="button" className={cls} aria-label={`Turn the ribbon to ${t.name}, ${t.status.toLowerCase()}`} aria-pressed={on} onClick={() => turn(t.key)}>
                  {inner}
                </button>
              ) : (
                <Link key={t.key} href={t.href} className={cls} aria-label={t.status === "Live" ? `${t.name}, live: open its page` : `${t.name}, soon: see it in the lineup`}>
                  {inner}
                </Link>
              );
            })}
          </div>
          <div className={`${s.meta} ${s.scrollCue} ${s.placedOnly}`}>
            <b>Scroll</b>
            <span aria-hidden>↓</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The one glass card: UI only, engine-true. */
function HeroCard() {
  const outcome = useMemo(() => search("linen shirt but not white"), []);
  return (
    <div className={s.heroCard}>
      <div className={s.cardK}>
        <i className={s.cardDot} />
        Growsearch · a shopper typed
      </div>
      <BarLine query={outcome.query} count={`${outcome.products.length} matches`} />
      <div className={s.thumbs}>
        {outcome.products.slice(0, 4).map((p) => (
          <Thumb key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
