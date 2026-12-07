"use client";

import { useEffect, useRef } from "react";
import Reveal from "./Reveal";

/** A feature: copy one side, its clip in a frame the other. Plays only while on screen. */
export default function VideoRow({
  eyebrow,
  title,
  bullets,
  video,
  index,
  flip,
}: {
  eyebrow: string;
  title: string;
  bullets: string[];
  video: string;
  index: number;
  flip?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !reduce) void v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <div className="grid gap-8 border-t border-(--hair) py-14 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-20">
      <Reveal className={flip ? "lg:order-2" : ""}>
        <p className="label text-(--muted)">
          <span className="text-(--signal)">{String(index).padStart(2, "0")}</span> {eyebrow}
        </p>
        <h3 className="h2 mt-4 text-[clamp(26px,2.8vw,38px)]">{title}</h3>
        <ul className="mt-5 grid gap-2.5">
          {bullets.map((b) => (
            <li key={b} className="flex gap-3 text-[15.5px] leading-[1.55] text-(--text-2)">
              <span className="mono text-(--muted)" aria-hidden>
                →
              </span>
              {b}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal delay={80} className={flip ? "lg:order-1" : ""}>
        {/* The clips are 9:16 phone recordings: shown whole, in a phone-shaped
            frame, on a panel that gives the row its weight. */}
        <figure className="relative grid place-items-center overflow-hidden rounded-[16px] border border-(--border) bg-(--surface) px-6 py-8">
          <div aria-hidden className="dotgrid absolute inset-0 opacity-60" />
          <div className="relative w-[min(70%,250px)] rounded-[30px] border border-[#3a3f46] bg-black p-[7px] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]">
            <video
              ref={ref}
              muted
              loop
              playsInline
              preload="none"
              poster={`${video}.jpg`}
              className="aspect-[9/16] w-full rounded-[24px] bg-black object-cover"
              aria-label={title}
            >
              <source src={`${video}.av1.mp4`} type='video/mp4; codecs="av01.0.08M.08"' />
              <source src={`${video}.mp4`} type="video/mp4" />
            </video>
          </div>
          <figcaption className="mono relative mt-5 text-[11px] text-(--muted)">recorded on a live Shopify store</figcaption>
        </figure>
      </Reveal>
    </div>
  );
}
