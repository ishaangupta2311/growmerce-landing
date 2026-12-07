"use client";

import { useId, useState } from "react";
import type { Faq as FaqItem } from "../../../(site)/_components/data";
import { PlusIcon } from "../../../(site)/_components/icons";
import { SectionHead } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

export default function Faq({ items, title = "Questions merchants ask.", kicker = "FAQ" }: { items: FaqItem[]; title?: string; kicker?: string }) {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <section className={`${s.bone} ${s.secPad}`} data-em-tone="bone">
      <div className={s.wrap}>
        <SectionHead kicker={kicker} title={title} tone="ink" />
        <div className={s.faqList}>
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <div key={it.q} className={s.faqItem}>
                <h3 style={{ margin: 0 }}>
                  <button type="button" id={`${base}-q${i}`} aria-expanded={isOpen} aria-controls={`${base}-a${i}`} onClick={() => setOpen(isOpen ? -1 : i)} className={s.faqQ}>
                    {it.q}
                    <PlusIcon />
                  </button>
                </h3>
                <div id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} className={`${s.faqA} ${isOpen ? s.faqAOpen : ""}`}>
                  <div className={s.faqAIn}>
                    <p>{it.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
