"use client";

import { Fragment, useEffect, useRef } from "react";
import s from "../../../(site)/_components/ember.module.css";

/**
 * Nebula's dark statement: smoke text whose words brighten to sand, in
 * reading order, as the block travels up the screen. Reversible.
 */
export default function BrightenText({ text, className = "", as: Tag = "p" }: { text: string; className?: string; as?: "p" | "h1" | "h2" }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = el.querySelectorAll<HTMLElement>("span[data-w]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let lit = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = reduced ? 1 : Math.min(1, Math.max(0, (vh * 0.86 - r.top) / (r.height + vh * 0.42)));
      const n = Math.round(p * spans.length);
      if (n === lit) return;
      lit = n;
      spans.forEach((sp, i) => sp.classList.toggle(s.lit, i < n));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <Tag ref={ref as React.Ref<never>} className={className}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span data-w className={s.w}>
            {w}
          </span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </Tag>
  );
}
