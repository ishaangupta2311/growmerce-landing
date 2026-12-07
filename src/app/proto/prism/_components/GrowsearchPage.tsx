"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import s from "../prism.module.css";
import Analytics from "./Analytics";
import AssistantTile from "./AssistantTile";
import Bench from "./Bench";
import Cta from "./Cta";
import Faq from "./Faq";
import { FunnelProvider, funnelLevels, useFunnel } from "./funnel";
import { useReducedMotion } from "./hooks";
import { ArrowIcon } from "./icons";
import Install from "./Install";
import LiveDemo from "./LiveDemo";
import Moments from "./Moments";
import { href } from "./nav";
import { GROWSEARCH_FAQ } from "./plans";
import PricingTiles from "./PricingTiles";
import { useHeroProgress } from "./useHeroProgress";

/* The copy and the live demo stack in the left column; the bench takes the
   whole right column and stays put (sticky) while the demo scrolls, so the
   visitor can watch their searches pour in. */
function Hero({ poster }: { poster?: string }) {
  const { counts, empty } = useFunnel();
  const panelRef = useRef<HTMLDivElement>(null);
  const progress = useHeroProgress(panelRef);
  const [shown, setShown] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section className={s.hero} aria-label="Growsearch">
      <div ref={panelRef} className={`${s.panel} ${s.panelGs} ${s.reveal} ${shown ? s.in : ""}`}>
        <div className={s.bokeh} style={{ right: -60, top: -80, width: 520, height: 420, background: "rgba(107,91,255,.22)" }} />
        <div className={s.bokeh} style={{ right: 260, bottom: -120, width: 460, height: 320, background: "rgba(255,200,154,.45)" }} />
        <div className={s.bokeh} style={{ left: -100, bottom: -80, width: 460, height: 300, background: "rgba(107,91,255,.12)" }} />

        <div className={`${s.copy} ${s.gsCopy}`}>
          <span className={`${s.eyebrow} ${s.warm} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "80ms" }}>
            <i />
            Live on Shopify
          </span>
          <h1 className={`${s.display} ${s.h1} ${s.reveal} ${shown ? s.in : ""}`} style={{ marginTop: 18, transitionDelay: "140ms", fontSize: "clamp(40px, 4.6vw, 66px)" }}>
            Search that understands shoppers.
          </h1>
          <p className={`${s.lede} ${s.sub} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "220ms" }}>
            Type the way you&apos;d ask a shop assistant. It finds the product, fixes the typo and never shows an empty page.
          </p>
          <div className={`${s.ctas} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "300ms" }}>
            <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={`${s.pill} ${s.pillLg}`}>
              Install on Shopify <ArrowIcon />
            </a>
            <Link href={href.try} className={`${s.pill} ${s.pillGhost} ${s.pillLg}`}>
              Try it on your store
            </Link>
          </div>
        </div>

        <div className={`${s.gsDemo} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "380ms" }}>
          <LiveDemo />
        </div>

        <div className={`${s.benchCol} ${s.benchColGs} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "200ms" }}>
          <Bench mode="analytics" counts={counts} fills={funnelLevels(counts)} emptySearches={empty} scrollProgress={progress} poster={poster} reducedMotion={reduced} />
          <p className={s.benchCaption}>Your searches · demo-store baseline</p>
        </div>
      </div>
    </section>
  );
}

export default function GrowsearchPage({ poster }: { poster?: string }) {
  return (
    <FunnelProvider>
      <Hero poster={poster} />
      <Moments />
      <AssistantTile />
      <Analytics />
      <Install />
      <PricingTiles toggle compact />
      <Faq items={GROWSEARCH_FAQ} />
      <Cta />
    </FunnelProvider>
  );
}
