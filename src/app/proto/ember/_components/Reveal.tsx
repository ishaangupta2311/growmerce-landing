"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "../../../(site)/_components/ember.module.css";

/**
 * Lifts its child in once, the first time enough of it is on screen. The
 * threshold is capped by what can ever be visible (innerHeight / height), so
 * a block taller than a short screen still fires.
 */
export default function Reveal({
  children,
  as: Tag = "div",
  className = "",
  delay = 0,
  from = "up",
  id,
}: {
  children: ReactNode;
  as?: "div" | "li" | "section" | "article" | "ul";
  className?: string;
  delay?: number;
  from?: "up" | "right";
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wanted = 0.22;
    const possible = Math.max(0.05, Math.min(1, (window.innerHeight * 0.9) / Math.max(1, el.offsetHeight)));
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add(s.in);
          io.disconnect();
        }
      },
      { threshold: Math.min(wanted, possible), rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as React.Ref<never>} id={id} className={`${from === "right" ? s.rvX : s.rv} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  );
}
