"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** True while the element is on screen (any part), for pausing demos and loops. */
export function useOnScreen(ref: RefObject<Element | null>, rootMargin = "0px") {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return on;
}

/**
 * How far an element has travelled through the viewport, 0 → 1, written to a
 * mutable box every frame it changes (never through React state). "enter"
 * runs from the element's top meeting the viewport's bottom to its bottom
 * meeting the top; "leave" runs from the element's top at the top of the
 * viewport to the element fully scrolled out (the hero's own height).
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: "enter" | "leave", onChange?: (p: number) => void): { current: number } {
  const box = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      let p: number;
      if (mode === "leave") p = -r.top / Math.max(1, r.height);
      else p = (vh - r.top) / Math.max(1, r.height + vh);
      p = Math.min(1, Math.max(0, p));
      if (p !== box.current) {
        box.current = p;
        onChange?.(p);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ref, mode, box, onChange]);
  return box;
}

/** True once the component has mounted: gate anything read from sessionStorage. */
const noopSubscribe = () => () => {};
export function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** True when the media query matches; false on the server and the first client render. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
