"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Marks its element `data-on` the first time it comes on screen, and never
 * again. One attribute write, no React state, so a scene starting to play
 * re-renders nothing. The CSS does the rest with transform and opacity.
 */
export default function InView({ children, className = "", id, margin = "0px 0px -22% 0px", style }: { children: ReactNode; className?: string; id?: string; margin?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.on = "";
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return (
    <div ref={ref} id={id} className={className} style={style}>
      {children}
    </div>
  );
}
