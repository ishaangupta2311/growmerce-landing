"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * A <section> that needs no script of its own. It is marked `data-on` the
 * first time it reaches the screen (its CSS entrance plays once) and
 * `data-live` on or off as it comes and goes (its CSS loops pause off
 * screen). Two attribute writes, no React state, nothing re-renders.
 */
export default function Play({ children, className = "", id, tone = "bone", style }: { children: ReactNode; className?: string; id?: string; tone?: "bone" | "ink"; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.on = "";
          start.disconnect();
        }
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    const live = new IntersectionObserver(([e]) => {
      el.dataset.live = e.isIntersecting ? "on" : "off";
    });
    start.observe(el);
    live.observe(el);
    return () => {
      start.disconnect();
      live.disconnect();
    };
  }, []);
  return (
    <section ref={ref} id={id} className={className} data-em-tone={tone} style={style}>
      {children}
    </section>
  );
}
