"use client";

import { SEEDED_TERMS, SEEDED_TOTALS, useSearchLog } from "@/components/proto/search-log";
import { DEMO_LABEL, money, SERIES } from "../dashboard";
import { useMounted } from "../motion";
import styles from "../../phone.module.css";

/**
 * The merchant's side at phone size: the demo store's month, a sparkline,
 * and the searches that sold. The last rows are the visitor's own searches
 * on this page, so the screen tells the truth about what they just typed.
 */

function Sparkline() {
  const max = Math.max(...SERIES);
  const min = Math.min(...SERIES);
  const w = 358;
  const h = 96;
  const pts = SERIES.map((v, i) => [(i / (SERIES.length - 1)) * w, h - 6 - ((v - min) / (max - min)) * (h - 12)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <svg className={styles.spark} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="dl-spark-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#D23A68" stopOpacity="0.18" />
          <stop offset="1" stopColor="#D23A68" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill="url(#dl-spark-fill)" />
      <path d={d} fill="none" stroke="#D23A68" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function AnalyticsScreen() {
  const mounted = useMounted();
  const searches = useSearchLog((s) => s.searches);
  const mine = mounted ? searches.filter((s) => s.mine).slice(0, 3) : [];
  const top = SEEDED_TERMS.filter((t) => !t.zero).slice(0, 3);
  return (
    <div className={styles.screen} aria-label="Growsearch analytics">
      <div className={styles.sbar} aria-hidden>
        <span className={styles.sig} />
        <span className={styles.batt} />
      </div>
      <div className={styles.aHead}>
        <h3>Searches that sold</h3>
        <span>{DEMO_LABEL} · 30 days</span>
      </div>
      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <small>Searches</small>
          <b>{SEEDED_TOTALS.searches.toLocaleString("en-US")}</b>
        </div>
        <div className={styles.kpi}>
          <small>Revenue</small>
          <b>{money(SEEDED_TOTALS.revenue)}</b>
        </div>
      </div>
      <Sparkline />
      <div className={styles.rows}>
        {top.map((t) => (
          <div key={t.term} className={styles.row}>
            <span>{t.term}</span>
            <b>{t.carts} carts</b>
            <i>{money(t.revenue)}</i>
          </div>
        ))}
      </div>
      {mine.length ? (
        <>
          <p className={styles.rowsLabel}>From your searches on this page</p>
          <div className={styles.rows}>
            {mine.map((s) => (
              <div key={s.id} className={styles.row}>
                <span>{s.query}</span>
                <b>
                  {s.results} {s.results === 1 ? "match" : "matches"}
                </b>
                {s.zeroResult ? <span className={styles.zero}>stock {s.recoveredTo ?? "it"}?</span> : <i>just now</i>}
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
