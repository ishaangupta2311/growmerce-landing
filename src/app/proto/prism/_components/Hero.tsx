"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import type { PrismTool } from "@/components/proto/r2/prism/types";
import s from "../prism.module.css";
import Bench from "./Bench";
import DarkStrip from "./DarkStrip";
import { FACTS } from "./FactsRow";
import { ArrowIcon } from "./icons";
import { useReducedMotion } from "./hooks";
import { href } from "./nav";
import { useHeroProgress } from "./useHeroProgress";

export default function Hero({ poster }: { poster?: string }) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  /* Written on scroll, read by the scene each frame; never read in render. */
  const progress = useHeroProgress(panelRef);
  const [shown, setShown] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const onSelect = useCallback(
    (tool: PrismTool) => {
      if (tool === "growsearch") router.push(href.growsearch);
      else document.getElementById("lineup")?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [router],
  );

  const enter = (delay: number) => ({ className: `${s.reveal} ${shown ? s.in : ""}`, style: { transitionDelay: `${delay}ms` } });
  return (
    <section className={s.hero} aria-label="Growmerce">
      <div ref={panelRef} className={`${s.panel} ${s.reveal} ${shown ? s.in : ""}`}>
        <div className={s.bokeh} style={{ right: -60, top: -80, width: 520, height: 420, background: "rgba(107,91,255,.22)" }} />
        <div className={s.bokeh} style={{ right: 260, bottom: -120, width: 460, height: 320, background: "rgba(255,200,154,.45)" }} />
        <div className={s.bokeh} style={{ left: -100, bottom: -80, width: 460, height: 300, background: "rgba(107,91,255,.12)" }} />

        <div className={s.copy}>
          <span className={`${s.eyebrow} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "80ms" }}>
            <i />
            Growmerce · ecommerce AI studio
          </span>
          <h1 className={`${s.display} ${s.h1} ${s.reveal} ${shown ? s.in : ""}`} style={{ marginTop: 18, transitionDelay: "140ms" }}>
            Instruments for the modern store.
          </h1>
          <p className={`${s.lede} ${s.sub} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "220ms" }}>
            Growmerce builds AI tools for Shopify stores. Growsearch is live. Assistant, Analytics and Voice are next.
          </p>
          <div className={`${s.ctas} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "300ms" }}>
            <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={`${s.pill} ${s.pillLg}`}>
              Install Growsearch <ArrowIcon />
            </a>
            <a href="#lineup" className={`${s.pill} ${s.pillGhost} ${s.pillLg}`}>
              See the lineup
            </a>
          </div>
          <div {...enter(380)}>
            <DarkStrip />
          </div>
        </div>

        <div className={`${s.benchCol} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: "200ms" }}>
          <Bench mode="hero" scrollProgress={progress} onSelect={onSelect} poster={poster} reducedMotion={reduced} />
        </div>
      </div>

      <div className={s.facts}>
        {FACTS.map((f, i) => (
          <div key={f.tag} className={`${s.fact} ${s.glass} ${s.lift} ${s.reveal} ${shown ? s.in : ""}`} style={{ transitionDelay: `${520 + i * 70}ms` }}>
            <span className={s.factN}>
              {f.n}
              <small>{f.small}</small>
            </span>
            <span className={s.tag}>{f.tag}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
