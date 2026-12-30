import type { ReactNode } from "react";
import type { FaqItem } from "@/lib/faqs";
import f from "./faq.module.css";

/**
 * A page's questions: the heading on the left, the list beside it. Each
 * question is a native <details>, the first one open, so nothing here needs
 * a script. `slate` is the small line over the heading, in the page's own style.
 */
export default function Faq({ id, slate, title, items }: { id: string; slate?: ReactNode; title: ReactNode; items: readonly FaqItem[] }) {
  return (
    <section id={id} className={f.faq} data-em-tone="bone" aria-labelledby={`${id}-h`}>
      <div className={f.in}>
        <div className={f.head}>
          {slate}
          <h2 id={`${id}-h`} className={f.h}>
            {title}
          </h2>
        </div>
        <div className={f.list}>
          {items.map((it, i) => (
            <details key={it.q} className={f.q} open={i === 0}>
              <summary>
                <h3>{it.q}</h3>
                <i aria-hidden />
              </summary>
              <p>{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
