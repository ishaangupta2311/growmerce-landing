"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Pointer parallax and scroll progress for a hero, written as CSS variables
 * on the element so every layer (cards, bag, curtain) reads them without
 * re-rendering: --ln-px/--ln-py (0–1), --ln-yaw (±14), --ln-pitch (±6),
 * --ln-p (0–1 over `span` of the hero's height, so the docking finishes while
 * the scene band is still fully in view), --ln-curtain, --ln-light.
 * Pointer motion is damped at 0.12 a frame; `progress.current` mirrors
 * --ln-p for the 3D scene; the hook owns and returns that ref.
 */
export function useHeroMotion(ref: RefObject<HTMLElement | null>, span = 0.35) {
  const progress = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0.5, y: 0.5 };
    const cur = { x: 0.5, y: 0.5 };
    let p = -1;
    let raf = 0;

    const write = () => {
      const st = el.style;
      st.setProperty("--ln-px", cur.x.toFixed(4));
      st.setProperty("--ln-py", cur.y.toFixed(4));
      st.setProperty("--ln-yaw", ((cur.x - 0.5) * 28).toFixed(3));
      st.setProperty("--ln-pitch", (-(cur.y - 0.5) * 12).toFixed(3));
    };
    const tick = () => {
      raf = 0;
      const dx = target.x - cur.x;
      const dy = target.y - cur.y;
      cur.x += dx * 0.12;
      cur.y += dy * 0.12;
      write();
      if (Math.abs(dx) > 0.0006 || Math.abs(dy) > 0.0006) raf = requestAnimationFrame(tick);
      else {
        cur.x = target.x;
        cur.y = target.y;
        write();
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      if (e.clientY > r.bottom || e.clientY < r.top) {
        target.x = 0.5;
        target.y = 0.5;
      } else {
        target.x = Math.min(1, Math.max(0, e.clientX / window.innerWidth));
        target.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      }
      kick();
    };
    const onLeave = () => {
      target.x = 0.5;
      target.y = 0.5;
      kick();
    };

    const onScroll = () => {
      const next = Math.min(1, Math.max(0, window.scrollY / Math.max(1, el.offsetHeight * span)));
      if (next === p) return;
      p = next;
      progress.current = p;
      const st = el.style;
      st.setProperty("--ln-p", p.toFixed(4));
      st.setProperty("--ln-curtain", (1 + 0.3 * p).toFixed(3));
      st.setProperty("--ln-light", (1 + 0.67 * p).toFixed(3));
    };

    write();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [ref, span]);
  return progress;
}
