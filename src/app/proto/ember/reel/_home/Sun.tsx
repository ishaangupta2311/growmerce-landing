"use client";

import { useEffect } from "react";
import s from "./sun.module.css";

/**
 * The studio's sun, drawn in a scene: the low one behind the plush on the
 * title card ("hero"), the high one under the Agent's problems ("agent").
 * Each holds both looks; which shows is the stylesheet's business.
 */
export default function Sun({ where }: { where: "hero" | "agent" }) {
  return (
    <div className={s.sun} data-sun={where} aria-hidden>
      <span>
        <i className={s.day} />
        <i className={s.rings} />
        <i className={s.noon} />
      </span>
    </div>
  );
}

const WIDE = "(min-width: 1024px)";
const STILL = "(prefers-reduced-motion: reduce)";

/**
 * Makes the two suns one (see sun.module.css). It measures where each rests
 * and gives both drawings the same path across the screen, from the first
 * resting place to the second, over the scroll from the title card to the
 * Agent's scene being pinned. Measured once and on resize, never per frame.
 * `from` and `to` are the ids of the two scenes. Anything in the second
 * marked data-sun-with is told the stretch of scroll too (--r0, --r1 and
 * data-travel), to time itself by.
 */
export function SunTravel({ from, to }: { from: string; to: string }) {
  useEffect(() => {
    const a = document.getElementById(from);
    const b = document.getElementById(to);
    const hero = a?.querySelector<HTMLElement>('[data-sun="hero"]');
    const agent = b?.querySelector<HTMLElement>('[data-sun="agent"]');
    if (!a || !b || !hero || !agent) return;
    const parts = [hero, agent, ...b.querySelectorAll<HTMLElement>("[data-sun-with]")];
    const wide = window.matchMedia(WIDE);
    const still = window.matchMedia(STILL);
    const driven = CSS.supports("animation-timeline: scroll()");
    let r0 = 0;
    let len = 1;
    let on = false;
    let raf = 0;

    const write = () => {
      raf = 0;
      if (still.matches) return;
      const q = Math.min(1, Math.max(0, (window.scrollY - r0) / len)).toFixed(4);
      hero.style.setProperty("--q", q);
      if (on) agent.style.setProperty("--q", q);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(write);
    };

    const measure = () => {
      on = wide.matches && !still.matches;
      const y = window.scrollY;
      r0 = a.getBoundingClientRect().top + y;
      const r1 = b.getBoundingClientRect().top + y;
      len = Math.max(1, r1 - r0);
      if (!on) {
        for (const el of parts) el.removeAttribute("data-travel");
        len = Math.max(1, a.getBoundingClientRect().height);
        return;
      }
      const h = a.getBoundingClientRect().height;
      /* Laid-out widths, to the fraction: a rounded one would leave the two drawings a hair apart. */
      const d0 = parseFloat(getComputedStyle(hero).width);
      const d1 = parseFloat(getComputedStyle(agent).width);
      /* Where the Agent's sun rests on the screen once its scene is pinned: its place on the stage, and the stage's in the pin. */
      const stage = agent.offsetParent as HTMLElement | null;
      const pin = stage?.offsetParent as HTMLElement | null;
      const rest = parseFloat(getComputedStyle(agent).top) + (stage && pin ? stage.getBoundingClientRect().top - pin.getBoundingClientRect().top : 0);
      /* The top of the sun on the screen: `start` on the title card, `rest` at the end. Each drawing gets that path in its own scene's terms. */
      const start = h - 0.66 * d0;
      const set = (el: HTMLElement, v: Record<string, string>) => {
        for (const k in v) el.style.setProperty(k, v[k]);
        el.setAttribute("data-travel", "");
      };
      const range = { "--r0": `${r0.toFixed(1)}px`, "--r1": `${r1.toFixed(1)}px` };
      set(hero, { ...range, "--y0": `${(0.34 * d0).toFixed(2)}px`, "--y1": `${(rest + len - h + d0).toFixed(2)}px`, "--s0": "1", "--s1": (d1 / d0).toFixed(6) });
      set(agent, { ...range, "--y0": `${(start - len - rest).toFixed(2)}px`, "--y1": "0px", "--s0": (d0 / d1).toFixed(6), "--s1": "1" });
      for (const el of parts.slice(2)) set(el, range);
      if (!driven) write();
    };

    let again = 0;
    const remeasure = () => {
      cancelAnimationFrame(again);
      again = requestAnimationFrame(measure);
    };
    measure();
    const ro = new ResizeObserver(remeasure);
    ro.observe(a);
    ro.observe(b);
    window.addEventListener("resize", remeasure);
    wide.addEventListener("change", remeasure);
    still.addEventListener("change", remeasure);
    /* Only a browser without scroll-driven animations needs telling where the scroll is. It listens whatever the motion
       setting, since that can change while the page is open; `write` stands still while reduced motion is on. */
    const listen = !driven;
    if (listen) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", remeasure);
      wide.removeEventListener("change", remeasure);
      still.removeEventListener("change", remeasure);
      if (listen) window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(again);
      for (const el of parts) el.removeAttribute("data-travel");
    };
  }, [from, to]);
  return null;
}
