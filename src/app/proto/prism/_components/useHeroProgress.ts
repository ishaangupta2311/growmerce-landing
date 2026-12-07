"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * The hero's scroll progress for the bench, 0 at the top and 1 once the page
 * has scrolled through `DOCK_SPAN` of the panel's height. The scene pauses
 * when the bench leaves the screen, so the cubes must finish landing while
 * the dish is still in view: at 1440×900 that is about the first 300px of
 * scroll, not the whole panel. Reversible; written on scroll and read by the
 * scene each frame, never in render.
 */
const DOCK_SPAN = 0.4;

export function useHeroProgress(panel: RefObject<HTMLElement | null>) {
  const progress = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const h = (panel.current?.offsetHeight || 1) * DOCK_SPAN;
      progress.current = Math.max(0, Math.min(1, window.scrollY / h));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [panel]);
  return progress;
}
