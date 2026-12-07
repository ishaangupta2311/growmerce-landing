"use client";

import { useEffect, useRef } from "react";
import a from "./home.module.css";

/**
 * From the top of the page to the end of 02, a scroll moves the page one
 * step: the title card, then each problem of 01 and of 02 in turn, then the
 * showreel. However hard the flick, the page stops at the next one, so no
 * problem is passed over and each gets its moment.
 *
 * It is the browser's own scroll snapping, not a script moving the page: the
 * wheel, the trackpad and a finger keep the system's feel, and the browser
 * only picks where they come to rest. The stops are the title card (.hero),
 * every step's marker (.mark) and this, which sits where the showreel
 * begins. Past it the page scrolls freely, so snapping is only on while this
 * is still below the top of the window.
 */
export default function SnapZone() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const end = ref.current;
    if (!end) return;
    const root = document.documentElement;
    let raf = 0;
    /* On while the showreel's top is still below the top of the window.
       Resting on that stop itself counts as past it: below it there is no
       stop, so snapping there would hold the page in place. Off while a link
       glides the page (data-glide, SmoothScroll): the glide may be going past
       the last stop, which would otherwise catch it. */
    const read = () => {
      raf = 0;
      const on = !root.hasAttribute("data-glide") && end.getBoundingClientRect().top > 1;
      const type = on ? "y mandatory" : "";
      if (root.style.scrollSnapType !== type) root.style.scrollSnapType = type;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      root.style.scrollSnapType = "";
    };
  }, []);
  return <span ref={ref} className={a.snapEnd} aria-hidden />;
}
