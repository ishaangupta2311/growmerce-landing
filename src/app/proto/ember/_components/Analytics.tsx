"use client";

import { SEEDED_TERMS, SEEDED_TOTALS, useSearchLog } from "@/components/proto/search-log";
import { useMounted } from "../../../(site)/_components/hooks";
import Reveal from "./Reveal";
import { SectionHead } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/**
 * The merchant's side: the demo store's month of searches with vermilion
 * bars, and the visitor's own searches from this page beside them. Numbers
 * are the seeded demo store's (search-log.ts), labelled as such; the cart
 * column is add-to-carts, never orders.
 */
export default function Analytics() {
  const mounted = useMounted();
  const searches = useSearchLog((st) => st.searches);
  const mine = mounted ? searches.filter((x) => x.mine).slice(0, 6) : [];
  const terms = SEEDED_TERMS.filter((t) => t.searches > 300).slice(0, 4);
  const max = Math.max(...terms.map((t) => t.searches));
  const fmt = (n: number) => n.toLocaleString("en-US");

  return (
    <section id="analytics" className={`${s.bone} ${s.secPad} ${s.anchor}`} data-em-tone="bone">
      <div className={s.wrap}>
        <SectionHead kicker="05 / Analytics" title="See which searches sold." tone="ink" />
        <Reveal className={s.dash}>
          <div>
            <div className={s.dashHead}>
              <span className={s.metaInk}>
                <b>Top searches</b>Demo store
              </span>
            </div>
            <div className={s.dashRows}>
              <div className={`${s.dashRow} ${s.dashCols}`}>
                <span aria-hidden />
                <span>searches</span>
                <span>carts</span>
              </div>
              {terms.map((t) => (
                <div key={t.term} className={`${s.dashRow} ${t.zero ? s.dashZeroRow : ""}`}>
                  <span className={s.dashTerm}>
                    {t.term}
                    {t.zero ? <span className={s.dashZero}>zero results</span> : null}
                  </span>
                  <span className={s.mono}>
                    {fmt(t.searches)}
                    <span className={s.srOnly}> searches</span>
                  </span>
                  <span className={s.mono}>
                    {fmt(t.carts)}
                    <span className={s.srOnly}> carts</span>
                  </span>
                  <div className={s.dashTrack}>
                    <div className={s.dashFill} style={{ width: `${Math.round((t.searches / max) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className={s.dashTotals}>
              <div className={s.dashTotal}>
                <b>{fmt(SEEDED_TOTALS.searches)}</b>
                <span className={s.mono}>searches</span>
              </div>
              <div className={s.dashTotal}>
                <b>{Math.round(SEEDED_TOTALS.zeroRate * 1000) / 10}%</b>
                <span className={s.mono}>zero results</span>
              </div>
              <div className={s.dashTotal}>
                <b>${fmt(SEEDED_TOTALS.revenue)}</b>
                <span className={s.mono}>from search</span>
              </div>
            </div>
          </div>
          <div className={s.dashMine}>
            <div className={s.dashHead}>
              <span className={s.metaInk}>
                <b>Your searches</b>this page
              </span>
            </div>
            {mine.length ? (
              <ul className={s.mineList}>
                {mine.map((x) => (
                  <li key={x.id} className={s.mineItem}>
                    <span>
                      {x.query}
                      {x.zeroResult ? <span className={s.dashZero}>zero</span> : null}
                    </span>
                    <span className={s.mono}>{x.recoveredTo ? `→ ${x.recoveredTo}` : `${x.results} results`}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={s.mineEmpty}>None yet; try the demo.</p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
