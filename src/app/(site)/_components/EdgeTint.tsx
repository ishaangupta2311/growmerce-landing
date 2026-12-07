"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import s from "./ember.module.css";

/**
 * Safari on an iPhone (iOS 26) paints a flat band of colour across the top
 * of the screen, behind the status bar, and another across the bottom, around
 * its own bar. It does not show the page there, so a band that doesn't match
 * the page reads as a white patch. This makes each band take the colour of
 * the section at that edge as you scroll.
 *
 * - The top band is the page's own background colour, with the nav's glass
 *   laid over it, so the body's background follows the section under the nav.
 * - The bottom band is the background colour of a box fixed across the
 *   bottom edge, if there is one, so a thin one (.edge) sits there and
 *   follows the section at the foot of the screen.
 *
 * A section names its colours with `--edge-top` and `--edge-bot`. Custom
 * properties inherit, so a part of a section can override
 * them for the stretch where it is at the edge (a scene's sun at the bottom
 * of its pinned screen). A section with a plain background needs neither.
 * A scene that fades through colours marks its sheets `data-edge-ground`.
 * The page's background never shows (every page covers it), so it is free
 * to follow the top.
 *
 * Only on iOS: nowhere else is there a band to match, so no listener runs
 * on a laptop or on Android.
 */
export default function EdgeTint() {
  const pathname = usePathname();

  useEffect(() => {
    /* -webkit-touch-callout is supported by Safari on iOS and iPadOS only. */
    if (!CSS.supports("-webkit-touch-callout", "none")) return;
    const body = document.body;
    /* The page's own colour, before this paints over it. */
    const page = getComputedStyle(body).backgroundColor;
    let bar: HTMLDivElement | null = null;
    let raf = 0;
    let top = "";
    let bot = "";

    /* Safari reads the box's colour when the box arrives and not after, so a
       new colour is a new box. */
    const paintFoot = (colour: string) => {
      const next = document.createElement("div");
      next.className = s.edge;
      next.setAttribute("aria-hidden", "true");
      next.style.backgroundColor = colour;
      if (bar) bar.replaceWith(next);
      else body.append(next);
      bar = next;
    };

    const read = () => {
      raf = 0;
      const x = window.innerWidth / 2;
      /* What is at each edge, looking through the nav at the top and through
         a modal's see-through backdrop (Safari lays those over the band
         itself) to what is under them: the page, or a sheet's own panel. */
      const under = (y: number) => document.elementsFromPoint(x, y).find((e) => !e.closest("header") && !e.matches(BACKDROPS)) ?? null;
      const t = under(2);
      const b = under(window.innerHeight - 2);
      const nt = colourOf(t, "top", page);
      const nb = colourOf(b, "bot", page);
      if (nt !== top) body.style.backgroundColor = top = nt;
      if (nb !== bot) paintFoot((bot = nb));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    /* Fonts and images settle the layout a moment after navigation. */
    const late = window.setTimeout(read, 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    /* The menu and the modals come and go without a scroll: look again
       whenever something is added to or taken off the page. */
    const mo = new MutationObserver(onScroll);
    mo.observe(body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      body.style.backgroundColor = "";
      bar?.remove();
    };
  }, [pathname]);

  return null;
}

/**
 * The colour a band should take for the element at that edge: the colours
 * its section names, or else the first solid background on the way up that
 * spans the screen (a card's own white is not the page's), or else the
 * page's own colour.
 */
function colourOf(el: Element | null, side: "top" | "bot", page: string): string {
  if (!el) return page;
  /* A scene going through dusk: sheets of colour over the whole screen,
     fading in or out one after another; the top one that is more than half
     on is what shows. */
  const ground = el.closest("section")?.querySelector("[data-edge-ground]");
  if (ground) {
    const sheets = [...ground.children].reverse();
    for (const sheet of sheets) {
      const cs = getComputedStyle(sheet);
      if (parseFloat(cs.opacity) >= 0.5) return cs.backgroundColor;
    }
  }
  const named = getComputedStyle(el).getPropertyValue(side === "top" ? "--edge-top" : "--edge-bot").trim();
  if (named) return named;
  const wide = window.innerWidth - 1;
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
    const bg = getComputedStyle(e).backgroundColor;
    if (solid(bg) && e.getBoundingClientRect().width >= wide) return bg;
  }
  return page;
}

/* The see-through backdrops behind the site's modals. */
const BACKDROPS = `.${s.modalBack}, .gate-backdrop`;

/** An rgb() colour, or an rgba() one that is fully opaque. */
const solid = (c: string) => c.startsWith("rgb(") || (c.startsWith("rgba(") && /,\s*1\)$/.test(c));
