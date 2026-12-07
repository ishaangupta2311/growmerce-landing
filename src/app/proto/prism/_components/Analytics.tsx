"use client";

import s from "../prism.module.css";
import BenchStandIn from "./BenchStandIn";
import CountUp from "./CountUp";
import { funnelLevels, useFunnel } from "./funnel";
import Reveal from "./Reveal";

const STATS = ["Searches", "Results", "Added", "Orders"];

/**
 * The merchant's side: the bench again, small, beside a dashboard that only
 * ever shows the visitor's own searches on this page. One canvas per page,
 * so this bench is the CSS one.
 */
export default function Analytics() {
  const { counts, empty, searches, orderTotal } = useFunnel();
  const recent = searches.slice(0, 5);

  return (
    <section className={s.section} id="analytics" aria-label="Analytics">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <span className={s.eyebrow}>
            <i />
            Analytics
          </span>
          <h2 className={`${s.display} ${s.h2} ${s.headTitle}`}>See which searches sold.</h2>
          <p className={s.lede} style={{ maxWidth: 520 }}>
            Every query is logged, even the ones you couldn&apos;t answer.
          </p>
        </Reveal>
        <div className={s.grid2} style={{ alignItems: "stretch" }}>
          <Reveal className={`${s.analyticsBench} ${s.glass}`}>
            <div>
              <BenchStandIn mode="analytics" counts={counts} fills={funnelLevels(counts)} emptySearches={empty} />
              <p className={s.benchCaption}>Demo-store baseline + yours</p>
            </div>
          </Reveal>
          <Reveal delay={80} className={`${s.dash} ${s.glass}`}>
            <span className={s.eyebrow}>
              <i />
              From your searches on this page
            </span>
            <div className={s.dashRow}>
              {STATS.map((label, i) => (
                <div key={label} className={s.dashStat}>
                  <span className={s.mono} style={{ color: "var(--mauve)" }}>
                    {label}
                  </span>
                  <b>
                    <CountUp value={counts[i]} />
                  </b>
                </div>
              ))}
            </div>
            <div className={s.dashList}>
              {recent.length ? (
                recent.map((x) => (
                  <div key={x.id} className={`${s.dashItem} ${x.followUp ? s.dashFollow : ""}`}>
                    <span>{x.query}</span>
                    {x.zeroResult ? (
                      <span className={`${s.mono} ${s.dashZero}`}>No exact match{x.recoveredTo ? ` · ${x.recoveredTo}` : ""}</span>
                    ) : (
                      <span className={s.mono} style={{ color: "var(--iris-d)" }}>
                        {x.followUp ? "follow-up · " : ""}
                        {x.results} {x.results === 1 ? "result" : "results"}
                        {x.events.some((e) => e.kind === "cart") ? " · added" : ""}
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div className={s.dashItem}>
                  <span className={s.small}>Search above.</span>
                </div>
              )}
              {orderTotal ? (
                <div className={s.dashItem}>
                  <span className={s.small}>Demo orders</span>
                  <span className={s.mono} style={{ color: "var(--iris-d)" }}>
                    ${orderTotal}
                  </span>
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
