"use client";

import { useEffect, useState } from "react";
import type { Section } from "./prepare";
import c from "./blog.module.css";

/**
 * The article's rail: its parts by number, with the one being read marked,
 * like the scene rail on a tool page. Nothing runs on scroll: an observer
 * keeps count of the headings that are above a line a quarter of the way
 * down the screen, and the part being read is the last of them. Its root
 * reaches far above the screen, so a heading counts as above the line however
 * it got there: scrolled past, or jumped over by a link.
 */
export default function Sections({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(-1);
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const above = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = els.indexOf(e.target as HTMLElement);
          if (e.isIntersecting) above.add(i);
          else above.delete(i);
        }
        setActive(above.size ? Math.max(...above) : -1);
      },
      { rootMargin: "1000000px 0px -75% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  return (
    <nav className={c.rail} aria-label="In this article">
      <ol>
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={i === active ? "true" : undefined}
              /* The page's smooth scroll takes the jump over from the browser,
                 which would have moved focus with it: move it here instead,
                 to the heading, without a second scroll. */
              onClick={() => document.getElementById(s.id)?.focus({ preventScroll: true })}
            >
              <b>{String(i + 1).padStart(2, "0")}</b>
              <span>{s.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
