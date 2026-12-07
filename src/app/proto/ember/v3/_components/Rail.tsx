"use client";

import { useEffect, useState } from "react";
import { SCENES } from "../../../../(site)/_components/screen/copy";
import v from "../../../../(site)/_components/screen/v3.module.css";

/**
 * The reel counter at the right edge: which of the four searches is playing.
 * An observer on the scenes sets it; nothing runs on scroll.
 */
export default function Rail() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = SCENES.map((sc) => document.getElementById(`scene-${sc.key}`)).filter((el): el is HTMLElement => !!el);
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
    <nav className={v.rail} aria-label="The four searches">
      <ol className={v.railIn}>
        {SCENES.map((sc, i) => (
          <li key={sc.key}>
            <a href={`#scene-${sc.key}`} className={v.railDot} aria-current={i === active ? "true" : undefined}>
              <span className={v.railNum}>0{i + 1}</span>
              <span className={v.railName}>{sc.slate}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
