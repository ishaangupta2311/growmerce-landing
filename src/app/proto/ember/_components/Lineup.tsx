"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { IMG } from "../../../(site)/_components/assets";
import { BarsIcon, ChatIcon, SearchIcon, WaveIcon } from "../../../(site)/_components/icons";
import { LATER, TOOLS } from "../../../(site)/_components/data";
import { SectionHead } from "../../../(site)/_components/ui";
import { isScrollLocked, scrollPageTo, scrollTarget } from "@/components/proto/scroll";
import s from "../../../(site)/_components/ember.module.css";

/** The nav's scrolled height (.nav[data-scrolled] .navIn), which it always has
 * by the time the page reaches this section. Measuring the header caught its
 * 86px to 64px shrink mid-transition and put the lock in the wrong place. */
const NAV_SCROLLED = 64;
const ICON = { search: SearchIcon, assistant: ChatIcon, analytics: BarsIcon, voice: WaveIcon } as const;
/** How fast the row eases toward where the wheel has sent it (per frame). */
const EASE = 0.14;

/**
 * The ribbon's words become four big tiles. On desktop with a mouse or
 * trackpad, the page stops when the heading and row sit centred under the nav,
 * and the wheel slides the row sideways instead: it starts on Growsearch fully
 * in view and ends on the last tile, then the page scrolls on. Nothing else
 * moves and the section keeps its own height (no tall runway). Scrolling past
 * any other way (keys, scrollbar, a link) leaves the row at the matching end.
 * Touch screens and windows under 1000px get a native snap scroller instead.
 */
export default function Lineup() {
  const block = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const tiles = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const bk = block.current;
    const tr = track.current;
    const ul = tiles.current;
    if (!bk || !tr || !ul) return;
    const mq = window.matchMedia("(min-width: 1000px) and (hover: hover) and (pointer: fine)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let overflow = 0;
    let at = 0; // where the row is, 0 (first tile) to 1 (last)
    let goal = 0; // where the wheel has sent it
    let raf = 0;

    const paint = () => {
      ul.style.transform = mq.matches ? `translate3d(${(-at * overflow).toFixed(1)}px,0,0)` : "";
    };
    const tick = () => {
      raf = 0;
      at += (goal - at) * (still.matches ? 1 : EASE);
      if (Math.abs(goal - at) * overflow < 0.5) at = goal;
      else raf = requestAnimationFrame(tick);
      paint();
    };
    const glide = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // The page scroll at which the block sits centred under the nav. If it is
    // taller than that space (short windows), keep the tiles whole and let the
    // heading's top tuck under the nav instead. Measured on resize (window,
    // row, or anything above changing the page's height), never per scroll.
    let lockAt = 0;
    const measureLock = () => {
      const vh = window.innerHeight;
      const h = bk.offsetHeight;
      const top = h <= vh - NAV_SCROLLED ? NAV_SCROLLED + (vh - NAV_SCROLLED - h) / 2 : vh - h - 12;
      lockAt = Math.round(bk.getBoundingClientRect().top + window.scrollY - top);
    };
    const lockY = () => lockAt;
    // Away from the lock, the row waits at the end the page will meet it from.
    const sync = (now = false) => {
      if (!mq.matches || !overflow) return;
      const y = scrollTarget();
      const ly = lockY();
      if (y < ly - 2) goal = 0;
      else if (y > ly + 2) goal = 1;
      if (now) {
        at = goal;
        paint();
      } else glide();
    };
    const measure = () => {
      overflow = mq.matches ? Math.max(0, ul.scrollWidth - tr.clientWidth) : 0;
      measureLock();
      if (!overflow) at = goal = 0;
      paint();
      sync(true);
    };
    const onWheel = (e: WheelEvent) => {
      if (!mq.matches || !overflow || e.ctrlKey || isScrollLocked()) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      const y = scrollTarget();
      const ly = lockY();
      // Held until the row has actually arrived at its end, not just been sent
      // there, so the page never starts moving while the row is still easing.
      const down = d > 0 && (goal < 1 || at < 1) && y <= ly + 2 && y + d >= ly - 2;
      const up = d < 0 && (goal > 0 || at > 0) && y >= ly - 2 && y + d <= ly + 2;
      if (!down && !up) return;
      // Ours: Lenis (listening on window, after this capture listener) never
      // sees it. The page finishes the bit of the step that reaches the lock;
      // the rest moves the row.
      e.preventDefault();
      e.stopImmediatePropagation();
      if (Math.abs(y - ly) > 0.5) scrollPageTo(ly);
      goal = Math.min(1, Math.max(0, goal + (d - (ly - y)) / overflow));
      glide();
    };
    const onScroll = () => sync();
    let resizing = 0;
    const onResize = () => {
      if (!resizing) resizing = requestAnimationFrame(() => {
        resizing = 0;
        measure();
      });
    };
    measure();
    const ro = new ResizeObserver(onResize);
    ro.observe(ul);
    ro.observe(tr);
    ro.observe(document.body);
    window.addEventListener("wheel", onWheel, { capture: true, passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onResize);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizing);
    };
  }, []);

  return (
    <section id="lineup" className={`${s.bone} ${s.lineup} ${s.anchor}`} data-em-tone="bone">
      <div ref={block}>
        <div className={s.wrap}>
          <SectionHead kicker="01 / Lineup" title="Four tools. One shelf." tone="ink" />
        </div>
        <div ref={track} className={s.track}>
          <ul ref={tiles} className={s.tiles}>
            {TOOLS.map((t) => {
              const Icon = ICON[t.key];
              const live = t.status === "Live";
              const inner = (
                <>
                  <div className={s.tileTop}>
                    <span className={s.tileStatus}>
                      <i />
                      {t.status}
                    </span>
                  </div>
                  {IMG.icons.has ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={IMG.icons[t.key]} alt="" className={s.tileIconImg} loading="lazy" width={384} height={384} />
                  ) : (
                    <div className={s.tileIcon}>
                      <Icon />
                    </div>
                  )}
                  <h3 className={s.tileName}>{t.name}</h3>
                  <p className={s.tileLine}>{t.line}</p>
                </>
              );
              return live ? (
                <li key={t.key} style={{ display: "contents" }}>
                  <Link href={t.href} className={`${s.tile} ${s.tileLive}`} aria-label={`${t.name}: open its page`}>
                    {inner}
                  </Link>
                </li>
              ) : (
                <li key={t.key} className={s.tile}>
                  {inner}
                </li>
              );
            })}
            <li className={s.ghostTail}>
              <div className={s.ghostItem} style={{ width: 300 }}>
                <div>
                  {LATER.join(" · ")}
                  <span className={s.mono}>— later</span>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
