"use client";

import { useId, useState } from "react";
import s from "../prism.module.css";
import { ChevronIcon } from "./icons";
import type { Faq as FaqItem } from "./plans";
import Reveal from "./Reveal";

/** A white-glass accordion, one answer open at a time. */
export default function Faq({ items, title = "Questions merchants ask." }: { items: FaqItem[]; title?: string }) {
  const id = useId();
  const [open, setOpen] = useState(0);
  return (
    <section className={s.section} style={{ paddingBottom: 48 }} aria-label="Questions">
      <div className={s.wrap}>
        <div className={s.grid2} style={{ alignItems: "start", gap: 32 }}>
          <Reveal className={s.head} style={{ marginBottom: 0 }}>
            <span className={s.eyebrow}>
              <i />
              FAQ
            </span>
            <h2 className={`${s.display} ${s.h2} ${s.headTitle}`}>{title}</h2>
          </Reveal>
          <Reveal delay={80} className={s.faq}>
            {items.map((f, i) => {
              const on = open === i;
              return (
                <div key={f.q} className={`${s.faqItem} ${s.glass} ${on ? s.faqOpen : ""}`}>
                  <button type="button" className={s.faqQ} aria-expanded={on} aria-controls={`${id}-${i}`} onClick={() => setOpen(on ? -1 : i)}>
                    {f.q}
                    <ChevronIcon />
                  </button>
                  <div id={`${id}-${i}`} className={s.faqA} role="region" aria-hidden={!on}>
                    <div>
                      <p>{f.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
