"use client";

import { useId, useState } from "react";
import Reveal from "./Reveal";
import { ChevronIcon } from "./icons";
import s from "./gs.module.css";

export type FaqItem = { q: string; a: string };

/** Three-question glass accordion. */
export default function Faq({ items, title = "Questions merchants ask.", id = "faq" }: { items: FaqItem[]; title?: string; id?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const ids = useId();
  return (
    <section className={`ln-paper ${s.section} !pt-0`} aria-labelledby={`${id}-title`}>
      <div className="ln-wrap">
        <Reveal className={s.head}>
          <h2 id={`${id}-title`} className="ln-h2">
            {title}
          </h2>
        </Reveal>
        <div className={s.faq}>
          {items.map((it, i) => {
            const on = open === i;
            return (
              <Reveal key={it.q} className="ln-glass" delay={i * 80}>
                <button type="button" className={s.q} aria-expanded={on} aria-controls={`${ids}-${i}`} onClick={() => setOpen(on ? null : i)}>
                  {it.q}
                  <ChevronIcon />
                </button>
                <div id={`${ids}-${i}`} className={`${s.a} ${on ? s.open : ""}`} hidden={false} aria-hidden={!on}>
                  <div>
                    <p className={s.aText}>{it.a}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
