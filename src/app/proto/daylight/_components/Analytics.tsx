"use client";

import { useRef } from "react";
import { SEEDED_TERMS, SEEDED_TOTALS, useSearchLog } from "@/components/proto/search-log";
import Reveal from "./Reveal";
import { DEMO_LABEL, int, money, SERIES } from "./dashboard";
import { useCountUp, useInView, useMounted } from "./motion";
import base from "../daylight.module.css";
import styles from "../growsearch.module.css";

function Sparkline({ active }: { active: boolean }) {
  const w = 1000;
  const h = 120;
  const max = Math.max(...SERIES);
  const min = Math.min(...SERIES);
  const pts = SERIES.map((v, i) => [(i / (SERIES.length - 1)) * w, h - 8 - ((v - min) / (max - min)) * (h - 16)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  /* The line is revealed by a clip that widens left to right. A dash offset
     cannot draw it to the end here: the stroke is non-scaling and the SVG is
     stretched to the card, so dash lengths and the path disagree. */
  const reveal = { transform: `scaleX(${active ? 1 : 0})`, transformOrigin: "0 0", transition: "transform 1.6s cubic-bezier(0.22, 1, 0.36, 1)" } as const;
  return (
    <svg className={styles.spark} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="dl-dash-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#D23A68" stopOpacity="0.16" />
          <stop offset="1" stopColor="#D23A68" stopOpacity="0" />
        </linearGradient>
        <clipPath id="dl-dash-clip">
          <rect x="0" y="0" width={w} height={h} style={reveal} />
        </clipPath>
      </defs>
      <g clipPath="url(#dl-dash-clip)">
        <path d={`${d} L${w} ${h} L0 ${h} Z`} fill="url(#dl-dash-fill)" />
        <path d={d} fill="none" stroke="#D23A68" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/**
 * The merchant's dashboard: the demo store's month, labelled as such, and
 * the visitor's own searches. Every seeded figure carries the demo label; a
 * term that found no exact match is marked "recovered", because its carts
 * and revenue are the nearest shelf's.
 */
export default function Analytics() {
  const ref = useRef<HTMLDivElement>(null);
  const active = useInView(ref, 0.3);
  const mounted = useMounted();
  const searches = useSearchLog((s) => s.searches);
  const mine = mounted ? searches.filter((s) => s.mine).slice(0, 5) : [];

  const nSearches = useCountUp(SEEDED_TOTALS.searches, active);
  const nAtc = useCountUp(SEEDED_TOTALS.addToCart * 100, active);
  const nZero = useCountUp(SEEDED_TOTALS.zeroRate * 100, active);
  const nRev = useCountUp(SEEDED_TOTALS.revenue, active);

  return (
    <section id="analytics" className={`${base.wrap} ${base.section}`} aria-labelledby="dl-analytics-title" style={{ scrollMarginTop: 56 }}>
      <Reveal className={styles.head}>
        <h2 id="dl-analytics-title" className={base.display}>
          See which searches sold.
        </h2>
        <p>Every query logged, including the ones you couldn&apos;t answer.</p>
      </Reveal>
      <Reveal>
        <div ref={ref} className={styles.dash}>
          <div className={styles.dashHead}>
            <h3>
              <span className={styles.demo}>{DEMO_LABEL}</span> Northfield General
            </h3>
            <span className={base.label}>Last 30 days</span>
          </div>
          <div className={styles.kpis}>
            <div className={styles.kpi}>
              <small>Searches</small>
              <b>{int(nSearches)}</b>
            </div>
            <div className={styles.kpi}>
              <small>Added to cart</small>
              <b>{nAtc.toFixed(0)}%</b>
            </div>
            <div className={styles.kpi}>
              <small>Zero results</small>
              <b>{nZero.toFixed(1)}%</b>
            </div>
            <div className={styles.kpi}>
              <small>Revenue from search</small>
              <b>{money(nRev)}</b>
            </div>
          </div>
          <Sparkline active={active} />
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Top searches</th>
                  <th>Searches</th>
                  <th>Carts</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {SEEDED_TERMS.slice(0, 5).map((t) => (
                  <tr key={t.term}>
                    <td>
                      {t.term}
                      {t.zero ? (
                        <span className={styles.tag} title="No exact match; shoppers were offered the nearest shelf, and these are its sales">
                          recovered
                        </span>
                      ) : null}
                    </td>
                    <td>{int(t.searches)}</td>
                    <td>{int(t.carts)}</td>
                    <td className={styles.rev}>{money(t.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={styles.mine}>
              <p className={base.label}>From your searches on this page</p>
              {mine.length ? (
                <ul>
                  {mine.map((s) => (
                    <li key={s.id} className={s.zeroResult ? styles.zero : undefined}>
                      <span>{s.query}</span>
                      <span>{s.zeroResult ? `0 · stock ${s.recoveredTo ?? "it"}?` : `${s.results} ${s.results === 1 ? "match" : "matches"}`}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>Type into the phone above.</p>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
