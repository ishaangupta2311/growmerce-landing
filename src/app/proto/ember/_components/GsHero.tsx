"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { SAMPLE_QUERIES } from "@/components/proto/search-engine";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { IMG } from "../../../(site)/_components/assets";
import FitWord from "./FitWord";
import { href } from "../../../(site)/_components/data";
import { useMediaQuery, useOnScreen, useReducedMotion, useScrollProgress } from "../../../(site)/_components/hooks";
import { Phone, PhoneScreen } from "./Phone";
import PhotoPhone from "../../../(site)/_components/PhotoPhone";
import { InstallPill, Meta, TextLink } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/* Scene B replaces the CSS word on desktop. Mobile and reduced motion use Archivo. */
const EmberWordmark = dynamic(() => import("@/components/proto/r2/ember/EmberWordmark"), { ssr: false, loading: () => null });

/**
 * The Growsearch poster: the hand and phone (E-03) with the live demo
 * composited on its screen, the translucent GROWSEARCH wordmark sliding
 * right to left behind it as you scroll. Scene B replaces the CSS word on desktop.
 */
export default function GsHero() {
  const ref = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(phoneRef, "120px");

  const progress = useScrollProgress(ref, "leave");
  const desktop = useMediaQuery("(min-width: 900px)");
  const reduced = useReducedMotion();
  const showScene = desktop && !reduced;
  useEffect(() => {
    let raf = 0;
    const el = wordRef.current;
    if (!el) return;
    const paint = () => {
      raf = 0;
      el.style.transform = `translateX(calc(-50% - ${(reduced ? 0 : progress.current * 30).toFixed(2)}vw))`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    if (!reduced) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [progress, showScene, reduced]);

  const screen = <LiveScreen paused={!onScreen} />;

  return (
    <section ref={ref} className={`${s.poster} ${s.gsHero}`} data-em-tone="poster">
      <div className={s.gsIn}>
        <div className={s.gsStage}>
          <div className={s.gsMetaTop}>
            <Meta k="Growsearch" v="AI search for Shopify" />
            <Meta k="Plans" v="from $49" />
            <Meta k="Trial" v="14 days" />
          </div>
          <div className={s.gsHead}>
            <h1 className={s.gsH1}>
              Search that
              <br />
              understands
              <br />
              shoppers.
            </h1>
            <div className={s.gsSide}>
              <p className={s.lede}>Shoppers type like they talk. Growsearch finds the product and fixes the typo.</p>
              <div className={s.gsCtas}>
                <InstallPill />
                <TextLink href={href.try}>Try it on your store</TextLink>
              </div>
            </div>
          </div>

          {showScene ? <EmberWordmark scrollProgress={progress} className={s.gsWordScene} /> : <div ref={wordRef} className={s.gsWord} aria-hidden>
            <FitWord text="GROWSEARCH" fitTo={`.${s.gsHero}`} />
          </div>}
          <div className={s.gsGlow} aria-hidden />

          <div ref={phoneRef} className={s.gsPhoneWrap}>
            {IMG.handPhone.has ? (
              <PhotoPhone className={s.gsPhoto} src={IMG.handPhone.src} width={IMG.handPhone.w} height={IMG.handPhone.h} corners={IMG.handPhone.corners} screen={IMG.handPhone.screen} radius={40} screenWidth={270} eager alt="A hand holding up a phone running Growsearch">
                {screen}
              </PhotoPhone>
            ) : (
              <div className={s.gsPhone}>
                <Phone>{screen}</Phone>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* The demo types a keystroke at a time. Its state lives here, not in GsHero, so
   each keystroke re-renders only the phone screen and never the hero around it
   (which used to make the 3D wordmark draw again on every letter).
   Four results on a 270px-wide logical screen: the UI reads larger on the photo and fills it. */
function LiveScreen({ paused }: { paused: boolean }) {
  const { state } = useDemoSearch({ samples: SAMPLE_QUERIES.slice(0, 5), paused, log: false, dwell: 3600 });
  return <PhoneScreen outcome={state.outcome} input={state.input} typing={state.phase === "typing"} max={4} chips />;
}
