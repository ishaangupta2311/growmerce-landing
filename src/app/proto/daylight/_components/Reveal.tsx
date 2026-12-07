"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import styles from "../daylight.module.css";

/** Fades and lifts its child in once, the first time enough of it is on screen. */
export default function Reveal({
  children,
  as: Tag = "div",
  className = "",
  delay = 0,
  id,
  style,
}: {
  children: ReactNode;
  as?: "div" | "li" | "section" | "article" | "p" | "h2" | "figure";
  className?: string;
  delay?: number;
  id?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = el.getBoundingClientRect().height;
    const fits = h > 0 ? (window.innerHeight / h) * 0.9 : 1;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add(styles.in);
          io.disconnect();
        }
      },
      { threshold: Math.min(0.18, fits), rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref as React.Ref<never>}
      id={id}
      className={`${styles.reveal} ${className}`}
      style={{ ...(delay ? ({ "--dl-delay": `${delay}ms` } as CSSProperties) : null), ...style }}
    >
      {children}
    </Tag>
  );
}
