"use client";

import { useEffect, useState } from "react";
import { SCENES } from "./copy";
import a from "./home.module.css";

/**
 * The reel counter: which scene is playing. A column of numbered ticks at the
 * right edge on a laptop, a strip of frames at the bottom on a phone. An
 * observer on the scenes sets it; nothing runs on scroll. Over a dark scene
 * the laptop's ticks turn light.
 */
export default function Rail() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = SCENES.map((sc) => document.getElementById(sc.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className={a.railTrack}>
      <nav className={a.rail} aria-label="Scenes" data-dark={SCENES[active]?.dark ? "" : undefined}>
        <ol>
          {SCENES.map((sc, i) => (
            <li key={sc.id}>
              <a href={`#${sc.id}`} className={a.railDot} aria-current={i === active ? "true" : undefined}>
                <span className={a.railName}>{sc.name}</span>
                <span className={a.railNum}>0{i}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
