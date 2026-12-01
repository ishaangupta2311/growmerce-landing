"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes } from "react";

/**
 * Adds `is-in` once the element enters the viewport. The threshold is
 * capped by viewport / element height, so a section taller than a phone
 * screen still fires (a fixed 0.3 never would). Kept in state so later
 * re-renders (a price toggle, a demo step) cannot un-reveal it.
 */
export default function Reveal({
  as,
  className = "",
  delay = 0,
  style,
  ...rest
}: { as?: ElementType; delay?: number } & HTMLAttributes<HTMLElement>) {
  const Tag = (as ?? "div") as "div";
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const threshold = Math.min(0.3, (window.innerHeight / Math.max(1, el.offsetHeight)) * 0.4);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setInView(true);
            io.disconnect();
          }
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const merged = { ...style, ...(delay ? { "--ln-delay": `${delay}ms` } : {}) } as CSSProperties;
  return <Tag ref={ref} className={`ln-reveal ${inView ? "is-in" : ""} ${className}`} style={merged} {...rest} />;
}
