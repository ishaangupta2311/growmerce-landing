"use client";

import { useEffect, useRef } from "react";
import type { FeatureRowData } from "@/app/proto/classic/growsearch/features/rows-data";
import Reveal from "./Reveal";
import { Check } from "./icons";

/**
 * The product page's feature rows: copy left, the existing feature video
 * right, inside a white frame on paper so the videos' orange reads as the
 * product's footage rather than the site's colour.
 */
export default function FeatureRows({ rows, start = 1 }: { rows: FeatureRowData[]; start?: number }) {
  return (
    <div className="mt-14 flex flex-col gap-16 md:gap-20">
      {rows.map((r, i) => (
        <Reveal key={r.title} className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,360px)] md:gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          <div className="max-w-[460px]">
            <p className="eyebrow text-(--green)">
              {String(start + i).padStart(2, "0")} / {r.eyebrow.toLowerCase()}
            </p>
            <h3 className="h3 mt-4 text-[26px] max-md:text-[22px]">{r.title}</h3>
            <ul className="mt-5 space-y-2.5">
              {r.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-[15.5px] leading-[1.5] text-(--ink-2)">
                  <Check className="mt-1 shrink-0 text-(--green)" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
          {/* The clips are portrait (1080×1920): a phone-shaped frame, kept narrow. */}
          <div className="card mx-auto w-full max-w-[300px] overflow-hidden p-2 md:max-w-[320px]">
            {r.videoSrc ? <FeatureVideo src={r.videoSrc} title={r.title} /> : <div className="aspect-[9/16] rounded-[10px] bg-(--cream)" />}
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** Plays while on screen, pauses when not; never downloads off screen. */
function FeatureVideo({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !reduced) void v.play().catch(() => {});
          else v.pause();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} poster={`${src}.jpg`} muted loop playsInline preload="none" aria-label={`${title}, product demonstration`} width={1080} height={1920} className="block aspect-[9/16] h-auto w-full rounded-[10px] bg-(--cream) object-cover">
      <source src={`${src}.av1.mp4`} type='video/mp4; codecs="av01.0.08M.08"' />
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}
