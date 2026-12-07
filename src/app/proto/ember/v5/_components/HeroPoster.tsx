"use client";

import { useEffect, useMemo, useRef } from "react";
import { search } from "@/components/proto/search-engine";
import { SCULPT_IMG } from "../../../../(site)/_components/assets";
import { href } from "../../../../(site)/_components/data";
import { useMediaQuery, useReducedMotion } from "../../../../(site)/_components/hooks";
import { SearchIcon } from "../../../../(site)/_components/icons";
import Sculpture from "../../_components/Sculpture";
import { InstallPill, TextLink, Thumb, money } from "../../../../(site)/_components/ui";
import { Burst, Line } from "./bits";
import { HERO_QUERY, TAPE } from "./copy";
import Poster from "./Poster";
import c from "../v5.module.css";

/**
 * Poster 1. Three lines of black type on flat orange and the ceramic G, which
 * is the page's only WebGL canvas (desktop with motion allowed; a rendered
 * image everywhere else). The poster stays pinned while the next one slides
 * over it, so the G's scroll progress is simply how far the page has moved
 * through one poster height. The height is cached, never read while scrolling.
 */
export default function HeroPoster() {
  const wrap = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const placed = useMediaQuery("(min-width: 1000px)");
  const reduced = useReducedMotion();
  const live3d = placed && !reduced;
  const found = useMemo(() => search(HERO_QUERY), []);
  const fix = found.chips.find((ch) => ch.kind === "fix");

  useEffect(() => {
    const el = wrap.current;
    if (!el || !live3d) return;
    let h = el.offsetHeight || 1;
    let raf = 0;
    const ro = new ResizeObserver(() => {
      h = el.offsetHeight || 1;
    });
    ro.observe(el);
    const read = () => {
      raf = 0;
      progress.current = Math.min(1, Math.max(0, window.scrollY / h));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [live3d]);

  return (
    <Poster tone="orange" first className={c.hero} label="Growmerce">
      <div ref={wrap} className={c.heroWrap}>
        <div className={c.band} aria-hidden />
        <div className={c.heroMain}>
          <div className={c.heroHead}>
            <h1 className={`${c.cond} ${c.heroH}`}>
              <Line i={0}>Smart apps</Line>
              <Line i={1}>for online</Line>
              <Line i={2} className={c.accentRed}>
                shops.
              </Line>
            </h1>
            <Burst className={c.heroBurst} rot={-12} delay={700}>
              Live on
              <br />
              Shopify
            </Burst>
          </div>

          <div className={c.heroArt}>
            {live3d ? (
              <Sculpture progress={progress} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={SCULPT_IMG.src} alt="A cream ceramic Growmerce G wrapped in a red ribbon" className={c.heroImg} width={SCULPT_IMG.w} height={SCULPT_IMG.h} fetchPriority="high" />
            )}
          </div>

          <div className={c.heroSide}>
            <p className={c.heroLede}>Growmerce makes apps that help online stores sell. The first one, Growsearch, finds what your shoppers mean.</p>
            <div className={c.ctaRow}>
              <InstallPill tone="ink" />
              <TextLink href={href.growsearch}>Meet Growsearch</TextLink>
            </div>
          </div>

          <div className={c.ticket}>
            <div className={c.ticketBar}>
              <SearchIcon />
              <span>{found.query}</span>
            </div>
            {fix ? <div className={c.ticketFix}>{fix.label}</div> : null}
            <ul className={c.ticketRow}>
              {found.products.slice(0, 2).map((p) => (
                <li key={p.id}>
                  <Thumb product={p} />
                  <span>{money(p.price)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={c.tape} aria-hidden>
          <div className={c.tapeIn}>
            {[0, 1].map((k) => (
              <span key={k}>
                {TAPE.map((t) => (
                  <i key={t}>{t}</i>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Poster>
  );
}
