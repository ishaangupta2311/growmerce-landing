"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * One camera set-up. Marks its element `data-on` the first time it comes on
 * screen (the cut in), and `data-live` for as long as any of it is on screen,
 * so loops can be paused when nobody is watching. Two attribute writes, no
 * React state.
 */
export default function Shot({ children, className = "", style, margin = "0px 0px -20% 0px" }: { children: ReactNode; className?: string; style?: CSSProperties; margin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const once = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.on = "";
          once.disconnect();
        }
      },
      { rootMargin: margin },
    );
    const live = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.dataset.live = "";
      else delete el.dataset.live;
    });
    once.observe(el);
    live.observe(el);
    return () => {
      once.disconnect();
      live.disconnect();
    };
  }, [margin]);
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
