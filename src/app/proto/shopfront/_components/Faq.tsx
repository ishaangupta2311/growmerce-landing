"use client";

import { useId, useState } from "react";
import type { FaqItem } from "@/lib/faqs";
import { ChevronDown } from "./icons";
import styles from "../shopfront.module.css";

/** One open at a time; height animates 240ms, chevron 200ms. */
export default function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const ids = useId();
  return (
    <div className="border-t border-(--line)">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className={styles.faqItem}>
            <h3 className="m-0">
              <button type="button" className={styles.faqBtn} aria-expanded={isOpen} aria-controls={`${ids}-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                {it.q}
                <ChevronDown className={styles.faqChevron} size={18} />
              </button>
            </h3>
            <div id={`${ids}-${i}`} className={styles.faqPanel} data-open={isOpen} role="region" aria-hidden={!isOpen}>
              <div className={styles.faqInner}>
                <p className={styles.faqAnswer}>{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
