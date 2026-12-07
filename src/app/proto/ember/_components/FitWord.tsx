"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * A single word sized so it spans exactly the width of the nearest `fitTo`
 * ancestor (default: the enclosing <section>). The mock set the giant
 * wordmark at 284px and let it crop ("OWMER"); here the whole word reads
 * deliberately on every screen size. Re-fits when fonts arrive and on resize.
 */
export default function FitWord({ text, className, fitTo = "section", inset = 0, style }: { text: string; className?: string; fitTo?: string; inset?: number; style?: React.CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const host = (el.closest(fitTo) as HTMLElement | null) ?? el.parentElement!;
    /* The live globals.css turns every property change into a 0.01ms
       transition under prefers-reduced-motion, so a width read straight
       after setting the probe size would see the old size. Inline
       !important beats that rule; the word never transitions anyway. */
    el.style.setProperty("transition", "none", "important");
    let raf = 0;
    const fit = () => {
      el.style.fontSize = "100px";
      const w = el.getBoundingClientRect().width;
      if (!w) return;
      const target = Math.max(0, host.clientWidth - inset * 2);
      el.style.fontSize = `${((100 * target) / w).toFixed(2)}px`;
    };
    const settle = () => {
      // Converges in one step: the width/size ratio is linear in the font.
      const target = Math.max(0, host.clientWidth - inset * 2);
      if (Math.abs(el.getBoundingClientRect().width - target) > 1.5) fit();
    };
    fit();
    document.fonts?.ready.then(settle);
    document.fonts?.addEventListener?.("loadingdone", settle);
    const late = window.setTimeout(settle, 1600);
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(settle);
    });
    ro.observe(host);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      document.fonts?.removeEventListener?.("loadingdone", settle);
    };
  }, [fitTo, inset, text]);
  return (
    <span ref={ref} className={className} style={style} aria-hidden>
      {text}
    </span>
  );
}
