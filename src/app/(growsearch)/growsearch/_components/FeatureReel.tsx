"use client";

import { useEffect, useRef } from "react";
import type { FeatureRowData } from "@/lib/growsearch-features";
import t from "../../../(site)/_tools/tools.module.css";
import g from "../growsearch.module.css";

/**
 * Every feature as a strip of real demo clips you swipe through, one short
 * title under each. Clips fetch nothing until they're on screen (poster
 * only, preload none), play while visible and pause when they leave, so the
 * strip only ever decodes the three or four you can see. A tap pauses or
 * plays a clip, and a clip you paused stays paused. Reduced motion keeps the
 * posters (and pauses anything playing if it's switched on). The detail
 * lines are kept for screen readers.
 */
export default function FeatureReel({ rows }: { rows: FeatureRowData[] }) {
  const strip = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const videos = [...el.querySelectorAll("video")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting && !still.matches && !v.dataset.held) void v.play().catch(() => {});
          else if (!e.isIntersecting) v.pause();
        }
      },
      { threshold: 0.35 },
    );
    videos.forEach((v) => io.observe(v));
    const onMotion = () => {
      if (still.matches) videos.forEach((v) => v.pause());
    };
    still.addEventListener("change", onMotion);
    return () => {
      io.disconnect();
      still.removeEventListener("change", onMotion);
    };
  }, []);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const v = e.currentTarget.querySelector("video");
    if (!v) return;
    if (v.paused) {
      delete v.dataset.held;
      void v.play().catch(() => {});
    } else {
      v.dataset.held = "1";
      v.pause();
    }
  };

  const step = (dir: 1 | -1) => {
    const el = strip.current;
    const tile = el?.querySelector("li");
    if (!el || !tile) return;
    el.scrollBy({ left: dir * (tile.getBoundingClientRect().width + 20) * 2, behavior: "smooth" });
  };

  return (
    <div className={g.reel}>
      <ul ref={strip} className={g.reelStrip}>
        {rows.map((r) => (
          <li key={r.title} className={g.reelTile}>
            <button type="button" className={g.reelClip} onClick={toggle} aria-label={`Play or pause the “${r.title}” demo`}>
              {r.videoSrc ? (
                <video muted loop playsInline preload="none" poster={`${r.videoSrc}.jpg`} aria-hidden="true">
                  <source src={`${r.videoSrc}.av1.mp4`} type='video/mp4; codecs="av01.0.08M.08"' />
                  <source src={`${r.videoSrc}.mp4`} type="video/mp4" />
                </video>
              ) : null}
            </button>
            <p className={g.reelTitle}>{r.title}</p>
            <ul className={t.sr}>
              {r.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <div className={g.reelNav}>
        <button type="button" aria-label="Previous features" onClick={() => step(-1)}>
          ←
        </button>
        <button type="button" aria-label="More features" onClick={() => step(1)}>
          →
        </button>
      </div>
    </div>
  );
}
