"use client";

import { useId, useState } from "react";
import { Plus } from "./icons";
import styles from "../daylight.module.css";

export type QA = { q: string; a: string };

export default function Faq({ items }: { items: QA[] }) {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <div className={styles.faq}>
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className={styles.faqItem}>
            <h3>
              <button type="button" id={`${base}-q${i}`} aria-expanded={isOpen} aria-controls={`${base}-a${i}`} onClick={() => setOpen(isOpen ? -1 : i)} className={styles.faqQ}>
                {it.q}
                <Plus />
              </button>
            </h3>
            <div id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} inert={!isOpen} className={`${styles.faqA} ${isOpen ? styles.open : ""}`}>
              <div>
                <p>{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
