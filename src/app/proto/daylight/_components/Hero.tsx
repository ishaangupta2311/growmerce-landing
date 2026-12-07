"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { productImage, type Product } from "@/components/proto/catalog";
import { looksLikeFollowUp } from "@/components/proto/search-engine";
import { useSearchLog } from "@/components/proto/search-log";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { D01, D02 } from "./assets";
import GlassCard from "./GlassCard";
import PhoneComposite from "./PhoneComposite";
import PhoneFrame from "./PhoneFrame";
import StoreScreen from "./screens/StoreScreen";
import { Arrow } from "./icons";
import { reducedMotion, useMounted } from "./motion";
import { TOOLS } from "./links";
import base from "../daylight.module.css";
import styles from "../home.module.css";

/**
 * The hero: copy on white, the silk below it, a hand holding a phone that
 * runs the live Growsearch demo, and two glass cards whose numbers are the
 * engine's. Typing pokes the silk; results landing flush it.
 *
 * Scene A is Astra's cloth (src/components/proto/r2/daylight, README there):
 * loaded client-side behind D-01 as its poster, driven by two counters and a
 * scroll ref. Below 900px or with reduced motion it shows the poster itself.
 */
const DaylightSilk = dynamic(() => import("@/components/proto/r2/daylight/DaylightSilk"), { ssr: false });

/* Where the phone screen sits on the silk: x left→right, y bottom→top. */
const SILK_ORIGIN: [number, number] = [0.52, 0.42];

/* The coffee query first: it is the one the cards were designed around. */
const HERO_SAMPLES = [
  "gift for someone who loves coffee",
  "linen shirt but not white",
  "something warm for a rainy commute",
  "kava drinks",
  "hedphones for the train",
  "skincare under $20",
];

export default function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const phoneEl = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mounted = useMounted();
  const [pulse, setPulse] = useState(0);
  const [flush, setFlush] = useState(0);
  const progress = useRef(0);

  const { state, setInput, submit, followUp, takeOver } = useDemoSearch({ samples: HERO_SAMPLES, typeSpeed: 42, dwell: 5200, aiDelay: 520 });
  const { input, phase, outcome, autoplay } = state;

  const [added, setAdded] = useState<ReadonlySet<string>>(() => new Set());
  const track = useSearchLog((s) => s.track);
  const cartCount = useSearchLog((s) => s.cart.length);

  /* Every keystroke, the demo's or the visitor's, lands on the cloth; results
     landing flush it toward violet. Both are counters derived from the demo's
     state during render, the way React adjusts state on a prop change. */
  const [prevInput, setPrevInput] = useState(input);
  if (input !== prevInput) {
    setPrevInput(input);
    if (input.length > 0 && input.length !== prevInput.length) setPulse(pulse + 1);
  }
  const [prevOutcome, setPrevOutcome] = useState(outcome);
  if (outcome !== prevOutcome) {
    setPrevOutcome(outcome);
    if (outcome) setFlush(flush + 1);
  }

  /* Scroll: the hand rises at half the page's speed at first and settles at
     --lift (home.module.css), so the room reserved under the fold never
     empties; the silk reads the hero's own progress. */
  useEffect(() => {
    const el = phoneEl.current;
    const sec = section.current;
    const st = stage.current;
    if (!el || !sec || !st) return;
    const still = reducedMotion();
    let raf = 0;
    const tick = () => {
      raf = 0;
      progress.current = Math.min(1, Math.max(0, window.scrollY / Math.max(1, st.offsetHeight)));
      if (still) return;
      const lift = parseFloat(getComputedStyle(sec).getPropertyValue("--lift")) || 0;
      const y = lift > 0 ? lift * (1 - Math.exp(-window.scrollY / (2 * lift))) : 0;
      el.style.transform = `translate3d(0, ${-y.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const onAdd = (p: Product) => {
    takeOver();
    setAdded((s) => new Set(s).add(p.id));
    track("cart", p);
  };

  /* Enter: a line that reads as a refinement of the answer on screen ("only
     under $30") narrows it; anything else is a new search. */
  const onSubmit = () => {
    const q = input.trim();
    if (q && outcome && looksLikeFollowUp(q)) followUp(q);
    else submit();
  };

  const landed = !!outcome;
  const n = outcome?.products.length ?? 0;
  const understood = outcome?.chips.filter((c) => c.kind !== "concept").slice(0, 3) ?? [];
  const cart = mounted ? cartCount : 0;

  const screen = (
    <StoreScreen
      input={input}
      phase={phase}
      outcome={outcome}
      interactive
      inputRef={inputRef}
      onInput={setInput}
      onSubmit={onSubmit}
      onFocus={takeOver}
      selectOnFocus={autoplay}
      onAdd={onAdd}
      added={added}
      cart={cart}
    />
  );

  return (
    <section ref={section} className={styles.hero} aria-labelledby="dl-hero-title">
      <div ref={stage} className={styles.stage}>
        <div className={styles.copy}>
          <p className={`${base.serif} ${styles.serifLine} ${base.rise}`}>An ecommerce AI studio.</p>
          <h1 id="dl-hero-title" className={`${base.display} ${styles.h1} ${base.rise}`} style={{ "--dl-delay": "80ms" } as React.CSSProperties}>
            Shoppers talk.
            <br />
            Your store listens.
          </h1>
          <p className={`${base.lede} ${styles.sub} ${base.rise}`} style={{ "--dl-delay": "160ms" } as React.CSSProperties}>
            Growmerce builds AI tools that plug into Shopify. The first, Growsearch, is live today.
          </p>
          <div className={`${styles.ctaRow} ${base.rise}`} style={{ "--dl-delay": "240ms" } as React.CSSProperties}>
            <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={base.pill}>
              Install Growsearch — free for 14 days <Arrow />
            </a>
          </div>
          <a href="#lineup" className={`${base.textlink} ${styles.more} ${base.rise}`} style={{ "--dl-delay": "300ms" } as React.CSSProperties}>
            See the lineup
          </a>
        </div>

        <div className={styles.silk} style={{ position: "absolute", left: 0, right: 0 }}>
          <DaylightSilk pulse={pulse} flush={flush} origin={SILK_ORIGIN} scrollProgress={progress} poster={D01.ready ? D01.src : undefined} />
        </div>
        <div className={styles.glow} aria-hidden />

        <div ref={phoneEl} className={`${styles.phone} ${D02.ready ? styles.phoneHand : ""}`}>
          <div className={styles.phoneInner}>
            {D02.ready ? (
              <PhoneComposite asset={D02} priority>
                {screen}
              </PhoneComposite>
            ) : (
              <PhoneFrame>{screen}</PhoneFrame>
            )}
          </div>
        </div>

        <GlassCard className={`${styles.card} ${styles.cardL} ${landed ? styles.cardIn : ""}`}>
          <p className={base.label}>Understood</p>
          <div className={styles.chips}>
            {understood.map((c) => (
              <span key={c.label} className={`${base.chip} ${base.chipGlass}`}>
                {c.label}
              </span>
            ))}
          </div>
          <p className={styles.cardLine}>Growsearch reads the sentence, not the keywords in it.</p>
        </GlassCard>

        <GlassCard className={`${styles.card} ${styles.cardR} ${landed ? styles.cardIn : ""}`}>
          <p className={base.label}>Results</p>
          <p className={`${base.num} ${styles.big}`}>
            {n}
            <small>{n === 1 ? "match" : "matches"}</small>
          </p>
          <div className={styles.mini}>
            {(outcome?.products ?? []).slice(0, 3).map((p) => (
              <span key={p.id}>
                <Image src={productImage(p.id)} alt={p.name} width={46} height={46} sizes="46px" />
              </span>
            ))}
          </div>
        </GlassCard>

        <div className={styles.lineup}>
          <span className={`${base.label} ${styles.head}`}>The lineup</span>
          {TOOLS.map((t) =>
            t.live ? (
              <Link key={t.name} href={t.href}>
                <i className={`${base.dot} ${base.dotLive}`} />
                {t.name} · live
              </Link>
            ) : (
              <span key={t.name}>
                <i className={base.dot} />
                {t.name} · soon
              </span>
            ),
          )}
        </div>
        <div className={styles.proof}>
          <b className={base.label}>Shopify App Store</b>
          14-day free trial
          <br />
          No card. Billed through Shopify.
        </div>
      </div>

      {/* Phones: the two cards become one, under the phone (§2.10). It sits at
          the section's end, where the wrist has dissolved. */}
      <GlassCard className={`${styles.card} ${styles.cardM} ${landed ? styles.cardIn : ""}`}>
        <p className={base.label}>Understood</p>
        <div className={styles.cardMRow}>
          <b>{n}</b>
          <span>{n === 1 ? "match" : "matches"}</span>
          <span className={styles.chips} style={{ marginTop: 0, marginLeft: "auto" }}>
            {understood.slice(0, 2).map((c) => (
              <span key={c.label} className={`${base.chip} ${base.chipGlass}`}>
                {c.label}
              </span>
            ))}
          </span>
        </div>
      </GlassCard>
    </section>
  );
}
