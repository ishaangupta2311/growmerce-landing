"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Storefront, { type StorefrontHandle } from "./Storefront";
import { Replay } from "./icons";
import { useTimers } from "./motion";
import styles from "../shopfront.module.css";

const QUERY = "gift for someone who loves coffee";
const NATIVE_MS = 40;
const AI_MS = 350;
const TRACK_MS = 600;

/**
 * S4. The speed story: native results land first, AI ranking a moment
 * later. "Replay" runs the bar in real time and the cards re-rank as the
 * second marker passes.
 */
export default function FastFirst() {
  const panel = useRef<StorefrontHandle>(null);
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(0);
  const [hit, setHit] = useState<0 | 1 | 2>(0);
  const { later, clear } = useTimers();

  const start = useCallback(() => {
    clear();
    setHit(0);
    setPlaying((n) => n + 1);
    panel.current?.run(QUERY);
    later(() => setHit(1), NATIVE_MS);
    later(() => setHit(2), AI_MS);
  }, [clear, later]);

  // Plays once, when the section is well in view.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let done = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (done) return;
        if (entries.some((e) => e.isIntersecting)) {
          done = true;
          start();
          io.disconnect();
        }
      },
      // 40% of the block, or as much of it as a short screen can show.
      { threshold: Math.min(0.4, (window.innerHeight / Math.max(1, el.getBoundingClientRect().height)) * 0.9) },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [start]);

  return (
    <section className="wrap section-tight">
      <div ref={box} className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <div className="max-w-[520px]">
          <p className="eyebrow text-(--green)">Fast first</p>
          <h2 className="h2-sm mt-5">Instant first. Smarter a moment later.</h2>
          <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">
            Native results appear immediately; AI ranking layers on top. No spinner while a model thinks.
          </p>

          <div className="mt-10">
            <div className="mono flex justify-between text-[11px] tracking-[0.1em] text-(--ink-3) uppercase">
              <span>search</span>
              <span>&nbsp;</span>
            </div>
            <div className={`${styles.track} mt-2`}>
              <div key={playing} className={styles.trackFill} data-play={playing > 0} style={{ transitionDuration: `${TRACK_MS}ms` }} />
              <span className={styles.marker} style={{ left: `${(NATIVE_MS / TRACK_MS) * 100}%` }} data-hit={hit >= 1} />
              <span className={styles.marker} style={{ left: `${(AI_MS / TRACK_MS) * 100}%` }} data-hit={hit >= 2} />
            </div>
            <div className="relative mt-4 h-[52px] text-[13px] leading-[1.35]">
              <p className="absolute left-0 max-w-[150px]">
                
                <span className={hit >= 1 ? "text-(--ink)" : "text-(--ink-3)"}>first results on screen</span>
              </p>
              <p className="absolute left-[58%] max-w-[170px]">
                
                <span className={hit >= 2 ? "text-(--ink)" : "text-(--ink-3)"}>AI ranking applied</span>
              </p>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <button type="button" className="btn btn-secondary btn-sm" onClick={start}>
                <Replay size={15} /> Replay
              </button>
              <span className="mono text-[12px] text-(--ink-3)">illustration, slowed to be visible</span>
            </div>
          </div>
        </div>

        <div>
          <Storefront ref={panel} mode="mini" autoplay={false} aiDelay={AI_MS} nativeOrder />
          <p className="mt-3 text-center text-[13px] text-(--ink-3)">Watch the beans and the mug move to the front when the AI ranking lands.</p>
        </div>
      </div>
    </section>
  );
}
