"use client";

import { useEffect } from "react";

/**
 * The page scrolls natively: the wheel, the trackpad and a finger move it
 * exactly as the system does, momentum and all. (Lenis used to ease the wheel
 * on laptops; it lagged behind the trackpad and fought macOS's own momentum.)
 *
 * Only a link to a place on the same page glides there, with reduced motion
 * it jumps. scrollIntoView honours each target's scroll-margin-top (.anchor),
 * so it lands where a hash jump from another page lands, clear of the nav.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href*='#']");
      if (!(a instanceof HTMLAnchorElement)) return;
      if (a.origin !== location.origin || a.pathname !== location.pathname || a.search !== location.search) return;
      const id = decodeURIComponent(a.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
      if (location.hash !== a.hash) history.pushState(history.state, "", a.hash);
    };
    /* Capture: ahead of next/link, which would otherwise take a hash link
       itself and jump. It stands aside for a click already handled. */
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
