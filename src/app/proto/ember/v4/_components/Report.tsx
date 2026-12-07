"use client";

import { SEEDED_JOURNEY, SEEDED_TERMS } from "@/components/proto/search-log";
import Reveal from "./Reveal";
import Folio from "./Folio";
import v from "../v4.module.css";

const fmt = (n: number) => n.toLocaleString("en-US");
const SHOWN = ["linen shirt", "rain jacket", "skincare under 20", "noise cancelling headphones"];
const STEP = { search: "Searched", reply: "Shown", click: "Opened", cart: "In the cart", checkout: "Paid" } as const;

/**
 * What lands on the owner's desk: the searches, the one shopper followed from
 * search to sale, and the things people asked for that the store doesn't
 * stock. The figures are the seeded demo store's (search-log.ts) and say so.
 */
export default function Report() {
  const rows = SEEDED_TERMS.filter((t) => SHOWN.includes(t.term));
  const max = Math.max(...rows.map((t) => t.searches));
  const missing = SEEDED_TERMS.filter((t) => t.zero && t.searches > 100);

  return (
    <section className={`${v.sec} ${v.blotter}`} data-em-tone="bone">
      <div className={v.wrap}>
        <Folio n="02" label="What you'll see" />
        <div className={v.reportHead}>
          <h2 className={v.h2}>
            Know what your shoppers <em>asked for.</em>
          </h2>
          <p className={v.body}>Every search is kept for you: what people looked for, what went in the cart, and what you don&apos;t stock yet.</p>
        </div>

        <div className={v.papers}>
          <Reveal className={v.ledgerWrap}>
            <div className={v.ledger}>
              <div className={v.sheetTop}>
                <span>Popular searches</span>
                <span className={v.demoTag}>Demo store · one month</span>
              </div>
              <div className={v.rows}>
                <div className={`${v.row} ${v.rowHead}`}>
                  <span>Shoppers typed</span>
                  <span>Searches</span>
                  <span>Added to cart</span>
                </div>
                {rows.map((t, i) => (
                  <div key={t.term} className={v.row}>
                    <span className={v.rowTerm}>{t.term}</span>
                    <span className={v.num}>{fmt(t.searches)}</span>
                    <span className={v.num}>{fmt(t.carts)}</span>
                    <div className={v.track} aria-hidden>
                      <div className={v.fill} style={{ "--w": (t.searches / max).toFixed(3), transitionDelay: `${200 + i * 90}ms` } as React.CSSProperties} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={140} className={v.receiptWrap}>
            <div className={v.receipt}>
              <div className={v.receiptK}>One shopper, start to finish</div>
              <ol className={v.steps}>
                {SEEDED_JOURNEY.map((e) => (
                  <li key={e.at} className={e.kind === "checkout" ? v.stepPaid : undefined}>
                    <span className={v.stepAt}>{e.at.slice(0, 5)}</span>
                    <span className={v.stepK}>{STEP[e.kind]}</span>
                    <span className={v.stepV}>{e.text.replace(/^(searched|assistant:|opened|added to cart,|checked out,)\s*/, "")}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          <Reveal delay={260} className={v.noteWrap}>
            <div className={v.note}>
              <div className={v.noteK}>Asked for. Not on your shelves.</div>
              <ul>
                {missing.map((t) => (
                  <li key={t.term}>
                    <b>{t.term}</b>
                    <span>{fmt(t.searches)} searches</span>
                  </li>
                ))}
              </ul>
              <p>Your next order, written by your shoppers.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
