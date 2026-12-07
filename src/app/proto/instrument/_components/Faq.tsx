"use client";

import { useId, useState } from "react";
import type { FaqItem } from "@/lib/faqs";
import Reveal from "./Reveal";

export default function Faq({ items, title = "Questions merchants ask.", id = "faq" }: { items: readonly FaqItem[]; title?: string; id?: string }) {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <section id={id} className="border-b border-(--hair)">
      <div className="mx-auto max-w-[880px] px-5 py-24 sm:px-10 lg:py-28">
        <Reveal>
          <p className="label text-(--signal)">FAQ</p>
          <h2 className="h2 mt-4">{title}</h2>
        </Reveal>
        <div className="mt-10 border-t border-(--hair)">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <div key={it.q} className="border-b border-(--hair)">
                <h3>
                  <button
                    type="button"
                    id={`${base}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${base}-a${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left text-[17px] font-medium text-(--text) transition-colors hover:text-(--signal)"
                  >
                    {it.q}
                    <svg viewBox="0 0 12 12" className={`size-3.5 shrink-0 text-(--muted) transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                      <path d="m3 4.5 3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </h3>
                <div
                  id={`${base}-a${i}`}
                  role="region"
                  aria-labelledby={`${base}-q${i}`}
                  className="grid transition-[grid-template-rows] duration-[240ms] ease-[var(--ease-quart)]"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[68ch] pb-6 text-[16px] leading-[1.65] text-(--text-2)">{it.a}</p>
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
