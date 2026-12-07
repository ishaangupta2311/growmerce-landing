"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { ASSETS } from "./assets";
import { DeadEndCard, GrowsearchCard, OrdersCard } from "./HeroCards";
import HeroScene from "./HeroScene";
import { ArrowIcon, Sparkle, TOOL_ICON } from "./icons";
import PosterBag from "./PosterBag";
import { href, TOOLS } from "./routes";
import { PillA } from "./ui";
import { useHeroMotion } from "./useHeroMotion";
import { useViewportWidth } from "./useViewport";
import s from "./hero.module.css";

const STAGE = 1248;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const progress = useHeroMotion(ref);
  const vw = useViewportWidth();
  /* The cards' stage is as wide as the page content (ln-wrap's gutters) and
     the cards shrink with it, never below 0.9 so the 11px labels stay legible. */
  const gutter = Math.min(64, Math.max(20, vw * 0.0445));
  const scale = Math.min(1, Math.max(0.9, (vw - 2 * gutter) / STAGE));
  const mobileScale = Math.min(1.05, Math.max(0.6, (Math.min(vw, 420) * 0.68) / 262));

  return (
    <section ref={ref} className={`ln-stage ${s.hero}`} aria-label="Growmerce">
      <div className="ln-curtain" aria-hidden />
      <div className="ln-curtain ln-curtain-b" aria-hidden />
      <div className="ln-curtain-pointer" aria-hidden />
      <div className="ln-floor" aria-hidden />

      <div className={`ln-wrap ${s.copy}`}>
        <span className="ln-eyebrow ln-rise">
          <i className="ln-dot" aria-hidden />
          Growmerce · an ecommerce AI studio
        </span>
        <h1 className={`ln-h1 ln-rise ${s.h1}`} style={{ "--ln-delay": "80ms" } as React.CSSProperties}>
          Plug <span className="ln-ai">AI</span> into your store.
        </h1>
        <p className={`ln-body ln-rise ${s.sub}`} style={{ "--ln-delay": "180ms" } as React.CSSProperties}>
          Growmerce builds AI tools that install into Shopify in minutes. Growsearch is live; more are on the bench.
        </p>
        <div className={`ln-rise ${s.ctas}`} style={{ "--ln-delay": "280ms" } as React.CSSProperties}>
          <PillA href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer">
            Install Growsearch
            <ArrowIcon className="size-4" />
          </PillA>
          <Link href={href.lineup} className="ln-pill ln-pill-ghost">
            See the lineup
          </Link>
        </div>
      </div>

      {/* Desktop: the scene fills the 450px band unscaled (a transformed parent
          would mis-measure the canvas); the cards sit on a stage as wide as
          the content, letting pointer events through to the cubes. The lineup
          itself is the orbiting cubes, and the section below: no card repeats it. */}
      <div className={s.band} style={{ "--s": scale } as React.CSSProperties}>
        <div className={s.aurora} aria-hidden />
        <div className={s.refl} aria-hidden />
        {vw >= 900 ? <HeroScene progress={progress} /> : null}
        <div className={s.stage}>
          <FloatingCard side="left" top={0} width={290} depth={0.8} delay={700}>
            <GrowsearchCard />
          </FloatingCard>
          <FloatingCard side="right" top={0} width={264} depth={0.6} delay={900}>
            <OrdersCard />
          </FloatingCard>
          <FloatingCard side="right" top={238} width={300} depth={1} delay={1100} className={s.cardThird}>
            <DeadEndCard />
          </FloatingCard>

          {/* The sparkles sit just outside the cards' scaled corners. */}
          <Star style={{ left: "calc(290px * var(--s, 1) + 18px)", top: -22, width: 44 }} />
          <Star style={{ right: "calc(264px * var(--s, 1) + 44px)", top: 34, width: 28, opacity: 0.85, animationDelay: "-2s" }} />
        </div>
      </div>

      {/* Under 900px: the poster bag with two cards on its corners, then the lineup as chips. */}
      <div className={`ln-wrap ${s.mobile}`}>
        <div className={s.mScene}>
          <div className={s.mBag}>
            <PosterBag width={Math.round(262 * mobileScale)} />
          </div>
          <div className={`${s.mCardA} ln-rise`} style={{ "--ln-delay": "600ms" } as React.CSSProperties}>
            <GrowsearchCard tiles={2} compact />
          </div>
          <div className={`${s.mCardB} ln-rise`} style={{ "--ln-delay": "800ms" } as React.CSSProperties}>
            <OrdersCard compact />
          </div>
        </div>
        <ChipRow />
      </div>

      <div className="ln-vignette" aria-hidden />
    </section>
  );
}

function Star({ style }: { style: React.CSSProperties }) {
  if (ASSETS.sparkle)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={ASSETS.sparkle} alt="" className={s.star} style={style} draggable={false} />;
  return <Sparkle className={s.star} style={style} />;
}

function FloatingCard({
  children,
  depth,
  delay,
  side,
  top,
  width,
  className = "",
}: {
  children: React.ReactNode;
  depth: number;
  delay: number;
  side: "left" | "right";
  top: number;
  width: number;
  className?: string;
}) {
  return (
    <div
      className={`${s.card} ${side === "right" ? s.cardRight : ""} ${className}`}
      style={{ [side]: 0, top: `calc(${top}px * var(--s, 1))`, width, "--d": depth } as React.CSSProperties}
    >
      <div className="ln-rise" style={{ "--ln-delay": `${delay}ms` } as React.CSSProperties}>
        {children}
      </div>
    </div>
  );
}

/** The docking, on a phone: four chips that light in sequence as they enter. */
function ChipRow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add(s.chipsOn);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={s.chips}>
      {TOOLS.map((t, i) => {
        const Icon = TOOL_ICON[t.key];
        return (
          <Link key={t.key} href={t.href} className={`${s.chip} ${t.status === "live" ? s.live : ""}`} style={{ "--ln-delay": `${i * 160}ms` } as React.CSSProperties}>
            <Icon />
            <span>
              {t.name}
              <br />
              {t.status}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
