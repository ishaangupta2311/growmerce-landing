"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Corners } from "./assets";
import s from "../prism.module.css";
import HandShot from "./HandShot";
import { ArrowIcon } from "./icons";
import { href } from "./nav";
import PhoneScreen from "./PhoneScreen";
import Reveal from "./Reveal";

/** The Growsearch spotlight: a dark wide card with the hand and phone. */
export default function Spotlight({ shot, corners }: { shot?: string; corners?: Corners }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`${s.section} ${s.sectionFlush}`} aria-label="Meet Growsearch">
      <div className={s.wrap}>
        <Reveal>
          <div ref={ref} className={`${s.spot} ${s.dark}`}>
            <div className={s.spotCopy}>
              <span className={`${s.eyebrow} ${s.warm} ${s.onDark}`}>
                <i />
                Growsearch · live
              </span>
              <h2 className={`${s.display} ${s.h2}`} style={{ marginTop: 18 }}>
                Meet Growsearch.
              </h2>
              <p className={s.lede} style={{ color: "rgba(255,255,255,.72)", marginTop: 18, maxWidth: 380 }}>
                Shoppers type like they talk. It finds the product.
              </p>
              <Link href={href.growsearch} className={`${s.pill} ${s.pillOnDark} ${s.pillLg}`} style={{ marginTop: 28 }}>
                See Growsearch <ArrowIcon />
              </Link>
            </div>
            <div className={s.spotStage}>
              {shot && corners ? (
                <HandShot src={shot} corners={corners} active={inView} />
              ) : (
                <div className={s.phone}>
                  <div className={s.phoneScreen}>
                    <PhoneScreen active={inView} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
