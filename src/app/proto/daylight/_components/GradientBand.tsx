"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { D04, D06 } from "./assets";
import { Arrow } from "./icons";
import { reducedMotion } from "./motion";
import { href } from "./links";
import base from "../daylight.module.css";
import styles from "../home.module.css";

/**
 * Section 3: the full-bleed gradient photograph. The headline is pinned while
 * the picture scrolls at 0.4×. Until D-04 lands, the light itself is the
 * picture: violet from the left, orange from the right, grain on top.
 */
export default function GradientBand() {
  const band = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = band.current;
    const ph = photo.current;
    if (!el || !ph || reducedMotion()) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      if (total <= 0) return;
      const p = Math.min(1, Math.max(0, -r.top / total));
      ph.style.transform = `translate3d(0, ${((p - 0.5) * -0.4 * window.innerHeight * 0.5).toFixed(1)}px, 0)`;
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

  return (
    <section ref={band} className={styles.band} aria-labelledby="dl-band-title">
      <div className={styles.bandSticky}>
        <div ref={photo} className={styles.bandPhoto}>
          {D04.ready ? <Image src={D04.src} alt={D04.alt} fill sizes="100vw" /> : <div className={styles.bandGradient} />}
        </div>
        <div className={styles.bandShade} aria-hidden />
        {D06.ready ? (
          <div className={styles.bandGrain} style={{ backgroundImage: `url(${D06.src})` }} aria-hidden />
        ) : (
          <svg className={styles.bandGrain} aria-hidden>
            <filter id="dl-band-grain">
              <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch" />
              <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .7 0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#dl-band-grain)" />
          </svg>
        )}
        <div className={styles.bandCopy}>
          <h2 id="dl-band-title" className={base.display}>
            Search that gets what people mean.
          </h2>
          <Link href={href.growsearch} className={styles.bandCta}>
            Meet Growsearch <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
