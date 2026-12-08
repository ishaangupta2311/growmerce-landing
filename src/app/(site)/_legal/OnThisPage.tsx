"use client";

import { useEffect, useId, useState } from "react";
import c from "./legal.module.css";

type Item = { id: string; heading: string };

/**
 * The index of a legal page. Beside the text on a wide screen, where it stays
 * put and marks the section being read; on a phone it is one row that opens
 * into the list, so fifteen links do not stand between the reader and the
 * first clause. Following a link leaves the list as it is: closing it then
 * would pull the page up from under the glide, which would land short.
 *
 * The section being read is the last one whose heading has passed a line a
 * quarter of the way down the screen. IntersectionObserver says so; nothing
 * here listens to scrolling.
 */
export default function OnThisPage({ items }: { items: Item[] }) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    const first = sections[0];
    const last = sections[sections.length - 1];
    if (!first || !last) return;

    /* Whatever comes before the first section: while it is what the line is
       in, the reader has not started and nothing is marked. */
    const lead = first.closest("article")?.querySelector("header") ?? null;
    /* The shell's footer. The last sections are short, and on a tall screen
       the page ends before their headings can climb to the line. */
    const footer = document.querySelector("footer");

    const inBand = new Set<Element>();
    let atEnd = false;
    /* A link that was just followed is the answer while the page glides to
       it, passing every section on its way, and after: a short section near
       the end cannot climb to the line. It stops being the answer as soon as
       the reader moves the page some other way (wheel, touch, keys, a press
       on the scrollbar, Back and Forward), or when the page comes to rest
       with its heading off the screen. */
    let chosen: string | null = null;

    const pick = () => {
      if (chosen) return;
      if (atEnd) return setActive(last.id);
      let current: string | null = null;
      for (const el of sections) if (inBand.has(el)) current = el.id;
      if (current) setActive(current);
      else if (lead && inBand.has(lead)) setActive(null);
    };

    const band = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target);
          else inBand.delete(e.target);
        }
        pick();
      },
      { rootMargin: "0px 0px -75% 0px" },
    );
    for (const el of sections) band.observe(el);
    if (lead) band.observe(lead);

    const end = new IntersectionObserver(
      ([e]) => {
        atEnd = e.intersectionRatio >= 0.99;
        pick();
      },
      { threshold: [0, 0.99] },
    );
    if (footer) end.observe(footer);

    const follow = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!(a instanceof HTMLAnchorElement)) return;
      const id = decodeURIComponent(a.hash.slice(1));
      if (!sections.some((el) => el.id === id)) return;
      chosen = id;
      setActive(id);
    };
    const release = () => {
      if (!chosen) return;
      chosen = null;
      pick();
    };
    const rest = () => {
      const el = chosen ? document.getElementById(chosen) : null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) release();
    };
    document.addEventListener("click", follow);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    window.addEventListener("pointerdown", release);
    window.addEventListener("popstate", release);
    window.addEventListener("scrollend", rest);
    return () => {
      band.disconnect();
      end.disconnect();
      document.removeEventListener("click", follow);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
      window.removeEventListener("pointerdown", release);
      window.removeEventListener("popstate", release);
      window.removeEventListener("scrollend", rest);
    };
  }, [items]);

  return (
    <nav aria-label="On this page" className={c.index} data-open={open || undefined}>
      <p className={c.indexLabel}>On this page</p>
      <button type="button" className={c.indexToggle} aria-expanded={open} aria-controls={listId} onClick={() => setOpen((v) => !v)}>
        <span>On this page</span>
        <b>{items.length}</b>
        <i aria-hidden />
      </button>
      <ol id={listId} className={c.indexList}>
        {items.map((item, i) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
              <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              {item.heading}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
