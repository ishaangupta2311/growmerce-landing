"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import c from "../v5.module.css";

const LiveContext = createContext(true);
/** True while this poster is the one being looked at: on screen and not yet pasted over. */
export const usePosterLive = () => useContext(LiveContext);

/**
 * One poster in the stack. Each sticks to the top of the screen and the next
 * one slides up over it, like bills pasted on a wall. All of it is CSS
 * (`position: sticky`); the script only does three things, none per frame:
 *
 * - sets the sticky offset once per resize, so a poster taller than the
 *   screen scrolls to its own bottom edge before it sticks;
 * - marks the poster seen the first time it comes up (entrances);
 * - marks it live while it is on screen and not covered by the next poster,
 *   so anything that moves (tape, demo, 3D) stops under a covered poster.
 */
export default function Poster({ tone, first = false, className = "", label, children }: { tone: "orange" | "red" | "ink"; first?: boolean; className?: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [live, setLive] = useState(first);
  const [seen, setSeen] = useState(first);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let onScreen = first;
    let covered = false;
    const push = () => setLive(onScreen && !covered);

    const fitTop = () => el.style.setProperty("--v5-top", `${Math.min(0, window.innerHeight - el.offsetHeight)}px`);
    fitTop();
    const ro = new ResizeObserver(fitTop);
    ro.observe(el);
    window.addEventListener("resize", fitTop);

    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        push();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);

    const seenIo = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        seenIo.disconnect();
      },
      { rootMargin: "0px 0px -28% 0px" },
    );
    seenIo.observe(el);

    /* Covered = the next poster has reached the top of the screen. */
    const next = el.nextElementSibling;
    const coverIo = next
      ? new IntersectionObserver(
          ([e]) => {
            covered = e.isIntersecting;
            push();
          },
          { rootMargin: "0px 0px -99% 0px" },
        )
      : null;
    if (next) coverIo?.observe(next);

    return () => {
      ro.disconnect();
      io.disconnect();
      seenIo.disconnect();
      coverIo?.disconnect();
      window.removeEventListener("resize", fitTop);
    };
  }, [first]);

  return (
    <section ref={ref} className={`${c.poster} ${c[tone]} ${className}`} data-em-tone="poster" data-live={live} data-seen={seen} aria-label={label}>
      <LiveContext.Provider value={live}>{children}</LiveContext.Provider>
    </section>
  );
}
