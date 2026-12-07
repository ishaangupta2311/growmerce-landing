"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useInView } from "./motion";

/**
 * Scroll reveal: 12px rise and fade, 480ms, once, when 30% in view. Delay in
 * ms staggers siblings. Rendered visible without JavaScript (see the
 * `html.js` gate in the stylesheet) and with reduced motion.
 *
 * The classes are `sf-reveal` / `sf-in`, not `reveal`: the live site's
 * globals.css owns an unlayered `.js .reveal { opacity: 0 }` that would
 * otherwise win and keep everything hidden.
 */
export default function Reveal({
  as = "div",
  delay = 0,
  threshold = 0.3,
  className = "",
  children,
  id,
}: {
  as?: "div" | "section" | "li" | "article" | "figure" | "p" | "header";
  delay?: number;
  threshold?: number;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, threshold);
  const Tag = as as "div";
  return (
    <Tag ref={ref} id={id} className={`sf-reveal${inView ? " sf-in" : ""} ${className}`} style={delay ? ({ "--delay": `${delay}ms` } as CSSProperties) : undefined}>
      {children}
    </Tag>
  );
}
