import type { CSSProperties } from "react";
import { PRODUCTS, productThumb } from "@/components/proto/catalog";
import { UNANSWERED } from "./copy";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "./home.module.css";

/* Three shelves from the demo catalogue, each row a different slice. */
const ROWS = [PRODUCTS.slice(0, 12), PRODUCTS.slice(12, 24), PRODUCTS.slice(24, 36)];

/**
 * Scene 01: the shop with nobody in it. Shelves drift past, full of things,
 * and the shopper's questions rise and fade with no one to hear them.
 */
export default function Nobody() {
  return (
    <section id="sc-nobody" className={a.nobody} data-em-tone="bone">
      <Shot className={a.shelves} margin="0px">
        <div className={a.shelvesIn} aria-hidden>
          {ROWS.map((row, r) => (
            <ul key={r} className={a.shelfRow} style={{ "--r": r } as CSSProperties}>
              {[...row, ...row].map((p, i) => (
                <li key={`${p.id}-${i}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={productThumb(p.id)} alt="" width={256} height={256} loading="lazy" />
                </li>
              ))}
            </ul>
          ))}
        </div>
        <ul className={a.asks} aria-label="Questions nobody answered">
          {UNANSWERED.map((q, i) => (
            <li key={q} className={a.askBubble} style={{ "--i": i } as CSSProperties}>
              {q}
            </li>
          ))}
        </ul>
      </Shot>
      <Shot className={`${a.wrap} ${a.nobodyCopy} ${a.cut}`}>
        <Slate n="01">The empty shop</Slate>
        <h2 className={a.h2}>
          Online, <em>nobody’s</em> there.
        </h2>
        <p className={a.body}>Shoppers ask. The page stays quiet.</p>
      </Shot>
    </section>
  );
}
