"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import { PLUSH, STORES } from "./copy";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "./home.module.css";
import s from "./stores.module.css";

/**
 * Scene 05: what three stores see with it. One store at a time, picked by
 * name: its number as big as a price, and what the store says beside it.
 * Every panel is in the page; the ones not picked are hidden.
 */
export default function Stores() {
  const id = useId();
  const [on, setOn] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const move = (e: React.KeyboardEvent) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const n = (on + by + STORES.list.length) % STORES.list.length;
    setOn(n);
    (tabs.current?.children[n] as HTMLElement | undefined)?.focus();
  };
  return (
    <section id="sc-stores" className={s.stores} data-em-tone="bone" aria-labelledby={`${id}-h`}>
      <Shot className={`${a.wrap} ${a.cut}`}>
        <Slate n="05">{STORES.slate}</Slate>
        <h2 id={`${id}-h`} className={`${a.h2} ${s.h}`}>
          See What Happens When Stores Put Growmerce <em>To Work</em>
        </h2>
        <div ref={tabs} className={s.tabs} role="tablist" aria-label="Stores" onKeyDown={move}>
          {STORES.list.map((st, i) => (
            <button key={st.name} type="button" role="tab" id={`${id}-t${i}`} aria-selected={i === on} aria-controls={`${id}-p${i}`} tabIndex={i === on ? 0 : -1} onClick={() => setOn(i)}>
              {st.name}
            </button>
          ))}
        </div>
        <div className={s.panels}>
          {STORES.list.map((st, i) => (
            <article key={st.name} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} className={s.panel} data-on={i === on ? "" : undefined} aria-hidden={i !== on || undefined}>
              <div className={s.stat} style={{ "--art": `url(${PLUSH}/${st.face}.webp)` } as CSSProperties}>
                <p className={s.num}>{st.number}</p>
                <p className={s.what}>{st.what}</p>
                <p className={s.from}>{st.from}</p>
              </div>
              <div className={s.say}>
                <h3>{st.name}</h3>
                <blockquote>“{st.quote}”</blockquote>
                {/* There is no case studies page yet: a placeholder, like the footer's two unlinked socials. */}
                <a href="#" className={s.go} onClick={(e) => e.preventDefault()}>
                  {STORES.cta}
                </a>
              </div>
            </article>
          ))}
        </div>
      </Shot>
    </section>
  );
}
