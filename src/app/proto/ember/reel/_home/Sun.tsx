"use client";

import { useEffect } from "react";
import s from "./sun.module.css";

/**
 * The studio's sun, drawn in a scene: the low one behind the plush on the
 * title card ("hero"), the high one under the Agent's problems ("agent"),
 * and the ember it has burnt down to under Growsearch's ("search"). Each
 * holds every look; which shows is the stylesheet's business.
 */
export default function Sun({ where }: { where: "hero" | "agent" | "search" }) {
  return (
    <div className={s.sun} data-sun={where} aria-hidden>
      <span>
        <span className={s.warm}>
          <i className={s.day} />
          <i className={s.rings} />
          <i className={s.noon} />
        </span>
        <i className={s.dusk} />
      </span>
    </div>
  );
}

const WIDE = "(min-width: 1024px)";
/* How long the Agent's end card holds before its scene leaves, as a share of the scroll it takes to leave; and so how far into leg 2 it lets go. */
const TAIL = 0.8;
const HELD = TAIL / (1 + TAIL);
const STILL = "(prefers-reduced-motion: reduce)";

/** Where a sun rests on the screen once its scene is pinned: its place on the stage, and the stage's in the pin. */
function restOf(sun: HTMLElement) {
  const stage = sun.offsetParent as HTMLElement | null;
  const pin = stage?.offsetParent as HTMLElement | null;
  return { pin, top: parseFloat(getComputedStyle(sun).top) + (stage && pin ? stage.getBoundingClientRect().top - pin.getBoundingClientRect().top : 0) };
}

/**
 * Makes the three suns one (see sun.module.css). It measures where each
 * rests and gives the drawings on either side of a join the same path
 * across the screen, over two stretches of scroll: leg 1, from the title
 * card to the Agent's scene being pinned; leg 2, from the Agent's scene
 * coming unpinned (its end card) to Growsearch's being pinned. Measured
 * once and on resize, never per frame. `scenes` are the three sections' ids.
 * Anything in them marked data-sun-with="1" or "2" is told that leg's
 * stretch of scroll too (--r0, --r1 and data-travel), to time itself by;
 * without scroll-driven animations, how far along it the scroll is (--q).
 */
export function SunTravel({ scenes }: { scenes: readonly [string, string, string] }) {
  const [one, two, three] = scenes;
  useEffect(() => {
    const a = document.getElementById(one);
    const b = document.getElementById(two);
    const c = document.getElementById(three);
    const hero = a?.querySelector<HTMLElement>('[data-sun="hero"]');
    const agent = b?.querySelector<HTMLElement>('[data-sun="agent"]');
    const search = c?.querySelector<HTMLElement>('[data-sun="search"]');
    if (!a || !b || !c || !hero || !agent || !search) return;
    const withLeg = (n: number) => [...document.querySelectorAll<HTMLElement>(`[data-sun-with="${n}"]`)];
    const also = [withLeg(1), withLeg(2)];
    const all = [hero, agent, search, ...also[0], ...also[1]];
    const wide = window.matchMedia(WIDE);
    const still = window.matchMedia(STILL);
    const driven = CSS.supports("animation-timeline: scroll()");
    /* Each leg's stretch of scroll: where it starts, and how long it is. */
    const legs = [
      { at: 0, len: 1 },
      { at: 0, len: 1 },
    ];
    let on = false;
    let raf = 0;
    const last = ["", ""];
    /* Leg 2's sinking, without scroll-driven animations (see sunSink). */
    const sink = { drop: 0, k: 1, total: 1 };

    /* Without scroll-driven animations: how far along each leg the scroll is, written only when it changes. */
    const write = () => {
      raf = 0;
      if (still.matches) return;
      const y = window.scrollY;
      const q = legs.map((l) => Math.min(1, Math.max(0, (y - l.at) / l.len)).toFixed(4));
      if (q[0] !== last[0]) {
        hero.style.setProperty("--q", q[0]);
        if (on) for (const el of [agent, ...also[0]]) el.style.setProperty("--q", q[0]);
      }
      if (on && q[1] !== last[1]) {
        const q2 = +q[1];
        const m2 = ((sink.drop * q2 + Math.max(0, q2 - HELD) * sink.total) / sink.k).toFixed(4);
        for (const el of [agent, search]) {
          el.style.setProperty("--q2", q[1]);
          el.style.setProperty("--m2", m2);
        }
        for (const el of also[1]) el.style.setProperty("--q", q[1]);
      }
      last[0] = q[0];
      last[1] = on ? q[1] : "";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(write);
    };

    const measure = () => {
      on = wide.matches && !still.matches;
      const y = window.scrollY;
      const ra = a.getBoundingClientRect();
      const top = (el: HTMLElement) => el.getBoundingClientRect().top + y;
      legs[0] = { at: ra.top + y, len: Math.max(1, top(b) - (ra.top + y)) };
      last[0] = last[1] = "";
      if (!on) {
        b.style.removeProperty("--tail");
        for (const el of all) {
          el.removeAttribute("data-travel");
          el.removeAttribute("data-dusk");
        }
        legs[0].len = Math.max(1, ra.height);
        return;
      }
      const px = (n: number) => `${n.toFixed(2)}px`;
      const set = (el: HTMLElement, mark: string, v: Record<string, string>) => {
        for (const k in v) el.style.setProperty(k, v[k]);
        el.setAttribute(mark, "");
      };

      /* Leg 1. The top of the sun on the screen goes from `start` on the title card to the Agent's `rest`, growing as it goes. Each drawing gets that path in its own scene's terms. */
      const h = ra.height;
      /* Laid-out widths, to the fraction: a rounded one would leave the two drawings a hair apart. */
      const d0 = parseFloat(getComputedStyle(hero).width);
      const d1 = parseFloat(getComputedStyle(agent).width);
      const rest = restOf(agent);
      const start = h - 0.66 * d0;
      const len = legs[0].len;
      const range = { "--r0": px(legs[0].at), "--r1": px(legs[0].at + len) };
      set(hero, "data-travel", { ...range, "--y0": px(0.34 * d0), "--y1": px(rest.top + len - h + d0), "--s0": "1", "--s1": (d1 / d0).toFixed(6) });
      set(agent, "data-travel", { ...range, "--y0": px(start - len - rest.top), "--y1": "0px", "--s0": (d0 / d1).toFixed(6), "--s1": "1" });
      for (const el of also[0]) set(el, "data-travel", range);

      /* Leg 2 starts while the Agent's scene is still pinned: its end card holds on for a tail (--tail, 4/5 of a pass) while the
         dusk begins, then the pin lets go (the bottom of its scene reaches the bottom of the screen) and the leg ends with Growsearch
         pinned. The two suns are the same size, so the sun only sinks: from the Agent's rest to Growsearch's, `drop` further down
         the screen, at an even pace over the whole leg. While held, the Agent's drawing only sinks; once its scene is leaving upward
         it also has to make up for the scene's travel, so its offset ends at the pass plus the drop (`k`). Growsearch's, arriving,
         is the same less `k`, so across the join the two are one disc. */
      const dusk = restOf(search);
      const pinH = rest.pin?.getBoundingClientRect().height ?? window.innerHeight;
      const end = top(c);
      const pass = Math.max(1, end - (top(b) + b.getBoundingClientRect().height - pinH));
      const tail = TAIL * pass;
      b.style.setProperty("--tail", px(tail));
      const from = end - pass - tail;
      legs[1] = { at: from, len: pass + tail };
      const drop = dusk.top - rest.top;
      const k = pass + drop;
      Object.assign(sink, { drop, k, total: pass + tail });
      const tm = drop * HELD;
      const range2 = { "--k0": px(from), "--k1": px(end) };
      set(agent, "data-dusk", { ...range2, "--t0": "0px", "--tm": px(tm), "--t1": px(k) });
      set(search, "data-dusk", { ...range2, "--t0": px(-k), "--tm": px(tm - k), "--t1": "0px" });
      for (const el of also[1]) set(el, "data-travel", { "--r0": px(from), "--r1": px(end) });
      if (!driven) write();
    };

    let again = 0;
    const remeasure = () => {
      cancelAnimationFrame(again);
      again = requestAnimationFrame(measure);
    };
    measure();
    const ro = new ResizeObserver(remeasure);
    for (const el of [a, b, c]) ro.observe(el);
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
      b.style.removeProperty("--tail");
      for (const el of all) {
        el.removeAttribute("data-travel");
        el.removeAttribute("data-dusk");
      }
    };
  }, [one, two, three]);
  return null;
}
