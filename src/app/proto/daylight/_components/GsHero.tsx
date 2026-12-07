"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { looksLikeFollowUp } from "@/components/proto/search-engine";
import { useSearchLog } from "@/components/proto/search-log";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { D01 } from "./assets";
import Phone from "./Phone";
import StoreScreen from "./screens/StoreScreen";
import { Arrow } from "./icons";
import { reducedMotion, useMounted } from "./motion";
import { href } from "./links";
import base from "../daylight.module.css";
import styles from "../growsearch.module.css";

const DaylightSilk = dynamic(() => import("@/components/proto/r2/daylight/DaylightSilk"), { ssr: false });

/**
 * The Growsearch hero: the phone, square-on and typeable, the silk behind it
 * at 60%. Scene B's WebGL phone is not part of Astra's delivery, so the phone
 * is the DOM frame with the same choreography: it starts turned away
 * (yaw −28°, pitch 6°), faces the visitor over the first 60% of the hero's
 * scroll, snaps square when the bar is focused, and tilts ±6° to the pointer.
 */
export default function GsHero() {
  const section = useRef<HTMLElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const phoneBox = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  const progress = useRef(0);
  const [pulse, setPulse] = useState(0);
  const [flush, setFlush] = useState(0);
  const [focused, setFocused] = useState(false);
  const [live, setLive] = useState(false);
  const pointer = useRef<[number, number]>([0, 0]);

  const { state, setInput, submit, followUp, takeOver } = useDemoSearch({ typeSpeed: 42, dwell: 5200, aiDelay: 520 });
  const { input, phase, outcome, autoplay } = state;
  const [added, setAdded] = useState<ReadonlySet<string>>(() => new Set());
  const track = useSearchLog((s) => s.track);
  const cartCount = useSearchLog((s) => s.cart.length);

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

  /* Scroll turns the phone to face the camera; the pointer adds a small tilt. */
  useEffect(() => {
    const el = tilt.current;
    const sec = section.current;
    if (!el || !sec) return;
    const still = reducedMotion();
    let raf = 0;
    const apply = () => {
      raf = 0;
      const h = sec.offsetHeight;
      const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, h)));
      progress.current = p;
      if (still) {
        el.style.transform = "none";
        return;
      }
      const t = focused ? 1 : Math.min(1, p / 0.6);
      const ease = 1 - Math.pow(1 - t, 3);
      const yaw = -28 * (1 - ease) + pointer.current[0] * 6;
      const pitch = 6 * (1 - ease) - pointer.current[1] * 6;
      el.style.transform = `rotateY(${yaw.toFixed(2)}deg) rotateX(${pitch.toFixed(2)}deg)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = phoneBox.current?.getBoundingClientRect();
      if (!r) return;
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      pointer.current = [Math.max(-1, Math.min(1, dx * 2.4)), Math.max(-1, Math.min(1, dy * 2.4))];
      onScroll();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [focused]);

  useEffect(() => {
    const t = window.setTimeout(() => setLive(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  const cart = mounted ? cartCount : 0;

  /* Enter refines the answer on screen when the line reads as a follow-up
     ("only under $30"); otherwise it is a new search. */
  const onSubmit = () => {
    const q = input.trim();
    if (q && outcome && looksLikeFollowUp(q)) followUp(q);
    else submit();
  };

  return (
    <section ref={section} className={`${base.wrap} ${styles.hero}`} aria-labelledby="dl-gs-title">
      <div className={styles.heroSilk}>
        <DaylightSilk pulse={pulse} flush={flush} amplitude={0.6} origin={[0.62, 0.5]} scrollProgress={progress} poster={D01.ready ? D01.src : undefined} />
      </div>
      <div className={styles.heroCopy}>
        <p className={`${base.serif} ${base.rise}`} style={{ fontSize: 30 }}>
          Your search bar, <em>listening.</em>
        </p>
        <h1 id="dl-gs-title" className={`${base.display} ${base.rise}`} style={{ "--dl-delay": "80ms" } as React.CSSProperties}>
          Search that understands shoppers.
        </h1>
        <p className={`${base.lede} ${base.rise}`} style={{ "--dl-delay": "160ms" } as React.CSSProperties}>
          Shoppers type like they talk. Growsearch finds the product, fixes the typo and never shows an empty page.
        </p>
        <div className={`${styles.ctas} ${base.rise}`} style={{ "--dl-delay": "240ms" } as React.CSSProperties}>
          <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={base.pill}>
            Install on Shopify <Arrow />
          </a>
          <Link href={href.try} className={`${base.outline} ${base.outlineLg}`}>
            Try it on your store
          </Link>
        </div>
      </div>
      <div ref={phoneBox} className={`${styles.heroPhone} ${live ? styles.live : ""} ${base.rise}`} style={{ "--dl-delay": "200ms" } as React.CSSProperties}>
        <div ref={tilt} className={styles.tilt}>
          <Phone priority>
            <StoreScreen
              input={input}
              phase={phase}
              outcome={outcome}
              interactive
              onInput={setInput}
              onSubmit={onSubmit}
              onFocus={() => {
                takeOver();
                setFocused(true);
              }}
              selectOnFocus={autoplay}
              onAdd={(p) => {
                takeOver();
                setAdded((s) => new Set(s).add(p.id));
                track("cart", p);
              }}
              added={added}
              cart={cart}
            />
          </Phone>
          <div className={styles.shadow} aria-hidden />
        </div>
        <p className={styles.hint}>Type your own.</p>
      </div>
    </section>
  );
}
