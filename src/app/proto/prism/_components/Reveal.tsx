"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import s from "../prism.module.css";

/**
 * Lifts its child 24px into place the first time it is seen. The threshold
 * is capped by how much of the element can fit on screen, so a section
 * taller than the viewport still fires on a short screen.
 */
export default function Reveal({
  children,
  as: Tag = "div",
  className = "",
  delay = 0,
  id,
  style,
}: {
  children: ReactNode;
  as?: "div" | "li" | "section" | "article" | "figure";
  className?: string;
  delay?: number;
  id?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const threshold = Math.min(0.18, (window.innerHeight * 0.5) / Math.max(1, el.offsetHeight));
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add(s.in);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as React.Ref<never>} id={id} className={`${s.reveal} ${className}`} style={{ ...(delay ? { transitionDelay: `${delay}ms` } : null), ...style }}>
      {children}
    </Tag>
  );
}
