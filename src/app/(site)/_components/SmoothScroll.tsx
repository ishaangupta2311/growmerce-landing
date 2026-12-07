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
    const root = document.documentElement;
    /* While the page glides to a link, scroll snapping (the home page's
       SnapZone) is off, or a stop on the way would catch the glide. It is
       back once the page has been still for a moment. */
    let settle = 0;
    const settled = () => {
      root.removeAttribute("data-glide");
      window.removeEventListener("scroll", moving);
      window.dispatchEvent(new Event("scroll"));
    };
    const moving = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(settled, 150);
    };
    const glide = () => {
      root.setAttribute("data-glide", "");
      root.style.scrollSnapType = "";
      window.addEventListener("scroll", moving, { passive: true });
      moving();
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href*='#']");
      if (!(a instanceof HTMLAnchorElement)) return;
      if (a.origin !== location.origin || a.pathname !== location.pathname || a.search !== location.search) return;
      const id = decodeURIComponent(a.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      glide();
      target.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
      if (location.hash !== a.hash) history.pushState(history.state, "", a.hash);
    };
    /* Capture: ahead of next/link, which would otherwise take a hash link
       itself and jump. It stands aside for a click already handled. */
    document.addEventListener("click", onClick, true);
    /* Back and forward put the page back where it was, which may be past the
       last stop: no snapping while they do. */
    window.addEventListener("popstate", glide);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", glide);
      window.removeEventListener("scroll", moving);
      window.clearTimeout(settle);
      root.removeAttribute("data-glide");
    };
  }, []);
  return null;
}
