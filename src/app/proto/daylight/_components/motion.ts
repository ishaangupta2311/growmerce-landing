"use client";

/* Small motion helpers for the Daylight prototype. */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** True once mounted; gate anything read from the browser. */
const noop = () => () => {};
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

/** Whether `query` matches, updated live. False on the server. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/**
 * True once `ref` has been at least `threshold` visible. An element taller
 * than the screen can never be `threshold` visible, so the share is capped by
 * what fits (round 1, lesson 10).
 */
export function useInView<T extends Element>(ref: RefObject<T | null>, threshold = 0.3, once = true): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = el.getBoundingClientRect().height;
    const fits = h > 0 ? (window.innerHeight / h) * 0.9 : 1;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setInView(true);
            if (once) io.disconnect();
          } else if (!once) setInView(false);
        }
      },
      { threshold: Math.min(threshold, fits) },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, once]);
  return inView;
}

/** Count from 0 to `target` over `duration` ms, ease-out-expo, once `active`. */
export function useCountUp(target: number, active: boolean, duration = 1100): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (reducedMotion()) {
      const id = requestAnimationFrame(() => setValue(target));
      return () => cancelAnimationFrame(id);
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(2, -10 * t);
      setValue(target * (t >= 1 ? 1 : e));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return value;
}

/**
 * How far `ref` has travelled through the viewport, 0 when its top is at the
 * bottom of the screen and 1 when its bottom is at the top. Written to a ref
 * every frame the page scrolls, so a scene can read it without re-rendering.
 */
export function useScrollProgress<T extends Element>(ref: RefObject<T | null>) {
  const progress = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height + window.innerHeight;
      progress.current = Math.min(1, Math.max(0, (window.innerHeight - r.top) / total));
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
  }, [ref]);
  return progress;
}

/**
 * Parallax: translate `ref` by `factor` × the distance it has scrolled from
 * its resting place, only while on screen. Transforms are written straight to
 * the element, so nothing re-renders.
 */
export function useParallax<T extends HTMLElement>(ref: RefObject<T | null>, factor: number, enabled = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || reducedMotion()) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.parentElement?.getBoundingClientRect() ?? el.getBoundingClientRect();
      const centre = r.top + r.height / 2 - window.innerHeight / 2;
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      el.style.transform = `translate3d(0, ${(-centre * factor).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      el.style.transform = "";
    };
  }, [ref, factor, enabled]);
}

/** Delay a function; cleared on unmount via the returned cleanup. */
export function useTimers() {
  const timers = useRef<number[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);
  return { later, clear };
}
