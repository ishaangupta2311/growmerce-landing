"use client";

/* Small motion helpers shared by the Shopfront prototype. */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

export const EASE_QUART = "cubic-bezier(0.25, 1, 0.5, 1)";
export const EASE_EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * A damped spring sampled into a CSS `linear()` easing, so WAAPI and CSS can
 * run a real spring (stiffness, damping, mass) instead of a bezier guess.
 */
export function spring(stiffness = 170, damping = 24, mass = 1): { easing: string; duration: number } {
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const wd = w0 * Math.sqrt(Math.max(0, 1 - zeta * zeta));
  // Settle time: amplitude envelope under 0.5%.
  const duration = Math.min(1600, Math.max(200, (-Math.log(0.005) / (zeta * w0)) * 1000));
  const steps = 32;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = ((i / steps) * duration) / 1000;
    let x: number;
    if (zeta < 1) {
      x = 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
    } else {
      x = 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    }
    pts.push(Number(x.toFixed(4)).toString());
  }
  pts[pts.length - 1] = "1";
  return { easing: `linear(${pts.join(", ")})`, duration: Math.round(duration) };
}

export const SPRING_CARD = spring(170, 24, 1);
export const SPRING_BUMP = spring(400, 22, 1);

/** True once mounted; use to gate anything read from the browser. */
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
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True once `ref` has been at least `threshold` visible. */
export function useInView<T extends Element>(ref: RefObject<T | null>, threshold = 0.3, once = true): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    /* An element taller than the screen can never be `threshold` visible
       (a dashboard on a phone held sideways), so cap the share at what fits. */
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

/**
 * Count from the previous value to `target` over `duration` ms, ease-out-expo.
 * The first count starts at 0 once `active` turns true.
 */
export function useCountUp(target: number, active: boolean, duration = 900): number {
  const [value, setValue] = useState(0);
  const from = useRef(0);
  const started = useRef(false);
  useEffect(() => {
    if (!active) return;
    if (reducedMotion()) {
      const id = requestAnimationFrame(() => {
        setValue(target);
        from.current = target;
      });
      return () => cancelAnimationFrame(id);
    }
    const start = performance.now();
    const a = started.current ? from.current : 0;
    started.current = true;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(2, -10 * t);
      const v = a + (target - a) * (t >= 1 ? 1 : e);
      setValue(v);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return value;
}

/** Bump an element: scale 1 → 1.15 → 1 on a spring. */
export function bump(el: Element | null) {
  if (!el || reducedMotion() || typeof el.animate !== "function") return;
  el.animate([{ transform: "scale(1)" }, { transform: "scale(1.15)", offset: 0.3 }, { transform: "scale(1)" }], {
    duration: SPRING_BUMP.duration,
    easing: SPRING_BUMP.easing,
  });
}

/**
 * Smooth-scroll to an element with our own easing, writing instant native
 * scrolls each frame. Lenis treats those as native input and stays in sync,
 * and the target is re-read every frame so a panel that changes height on
 * the way down cannot leave us short. A wheel or touch cancels it.
 */
let scrollRaf = 0;
export function scrollToEl(target: HTMLElement | string, offset = -88, duration = 1000) {
  const el = typeof target === "string" ? document.getElementById(target) : target;
  if (!el) return;
  cancelAnimationFrame(scrollRaf);
  const root = document.documentElement;
  const prevBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  const dest = () => Math.min(el.getBoundingClientRect().top + window.scrollY + offset, root.scrollHeight - window.innerHeight);
  if (reducedMotion()) {
    window.scrollTo({ top: dest(), behavior: "auto" });
    root.style.scrollBehavior = prevBehavior;
    return;
  }
  const from = window.scrollY;
  const start = performance.now();
  const stop = () => {
    cancelAnimationFrame(scrollRaf);
    root.style.scrollBehavior = prevBehavior;
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
  };
  window.addEventListener("wheel", stop, { passive: true, once: true });
  window.addEventListener("touchstart", stop, { passive: true, once: true });
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const e = 1 - Math.pow(1 - t, 4); // ease-out-quart
    window.scrollTo({ top: from + (dest() - from) * e, behavior: "auto" });
    if (t < 1) scrollRaf = requestAnimationFrame(tick);
    else stop();
  };
  scrollRaf = requestAnimationFrame(tick);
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
