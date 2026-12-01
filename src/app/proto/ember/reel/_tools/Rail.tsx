"use client";

import { useEffect, useState } from "react";
import t from "./tools.module.css";

/**
 * The scene counter at the right edge: which scene of the film is playing.
 * An observer on the scenes sets it; nothing runs on scroll. Place it as the
 * first child of the element that wraps the numbered scenes.
 */
export default function Rail({ scenes, label }: { scenes: { id: string; name: string; dark?: boolean }[]; label: string }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = scenes.map((sc) => document.getElementById(sc.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [scenes]);
  return (
    <nav className={t.rail} aria-label={label} data-dark={scenes[active]?.dark ? "" : undefined}>
      <ol className={t.railIn}>
        {scenes.map((sc, i) => (
          <li key={sc.id}>
            <a href={`#${sc.id}`} className={t.railDot} aria-current={i === active ? "true" : undefined}>
              <span className={t.railNum}>{String(i + 1).padStart(2, "0")}</span>
              <span className={t.railName}>{sc.name}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
