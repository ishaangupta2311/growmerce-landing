"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { SCENES } from "./copy";
import b from "../b.module.css";

const LiveCtx = createContext(0);

/** True while this frame is the one under the camera (centred in the window). */
export const useLive = (index: number) => useContext(LiveCtx) === index;

/**
 * The light table. It watches which frame sits on the window's centre line
 * and calls that one "live": only the live frame is in colour and playing,
 * the rest wait as pencil sketches. The same number drives the film-strip
 * rail. One observer, no scroll listener: it only measures when a frame
 * crosses the centre line.
 */
export default function Board({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-scene]"));
    const io = new IntersectionObserver(
      () => {
        // Whichever frame is nearest the centre line. Measured here rather than read
        // from the entries, so a jump straight to the footer still lands on the last one.
        const mid = window.innerHeight / 2;
        let best = 0;
        let gap = Infinity;
        els.forEach((el, i) => {
          const r = el.getBoundingClientRect();
          const d = r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0;
          if (d < gap) {
            gap = d;
            best = i;
          }
        });
        setActive(best);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const total = String(SCENES.length).padStart(2, "0");
  return (
    <div ref={ref} className={b.board}>
      <nav className={b.rail} aria-label="Frames on this page">
        <ol className={b.strip}>
          {SCENES.map((sc, i) => (
            <li key={sc.key}>
              <a href={`#sc-${sc.key}`} className={b.cell} aria-current={i === active ? "true" : undefined}>
                <span className={b.cellNum}>0{i + 1}</span>
                <span className={b.cellName}>{sc.name}</span>
              </a>
            </li>
          ))}
        </ol>
        <p className={b.counter} aria-hidden>
          <i className={b.rec} />
          SC 0{active + 1} / {total}
        </p>
      </nav>
      <LiveCtx.Provider value={active}>{children}</LiveCtx.Provider>
    </div>
  );
}
