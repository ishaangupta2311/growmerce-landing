"use client";

import { useEffect, useRef, useState } from "react";
import { SEEDED_TOTALS, useSearchLog } from "@/components/proto/search-log";
import Reveal from "./Reveal";
import { Label } from "./ui";
import s from "./gs.module.css";

/* Section 4: the merchant's side. Every figure is the seeded demo store's,
   labelled as such, and the list is whatever the visitor typed on this page. */

const carts = (n: number) => `${n} ${n === 1 ? "cart" : "carts"}`;

const ZERO = Math.round(SEEDED_TOTALS.searches * SEEDED_TOTALS.zeroRate);
const CARTS = Math.round(SEEDED_TOTALS.searches * SEEDED_TOTALS.addToCart);
const PCT = Math.round(SEEDED_TOTALS.addToCart * 100);

function useCountUp(to: number, run: boolean, ms = 1400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      raf = requestAnimationFrame(() => setN(to));
      return () => cancelAnimationFrame(raf);
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      setN(Math.round(to * e));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run, ms]);
  return n;
}

function Stat({ label, value, small, run, delay = 0 }: { label: string; value: number; small?: string; run: boolean; delay?: number }) {
  const n = useCountUp(value, run);
  return (
    <Reveal className={s.stat} delay={delay}>
      <Label>{label}</Label>
      <p className={s.statN}>
        {n.toLocaleString()}
        {small ? <small>{small}</small> : null}
      </p>
    </Reveal>
  );
}

export default function Analytics() {
  const root = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  const searches = useSearchLog((st) => st.searches);
  const mine = searches.filter((x) => x.mine).slice(0, 6);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setRun(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="analytics" className={`ln-paper ${s.section}`} aria-labelledby="analytics-title">
      <div className="ln-wrap">
        <Reveal className={s.head}>
          <h2 id="analytics-title" className="ln-h2">
            See which searches sold.
          </h2>
        </Reveal>

        <div ref={root} className={`ln-glass ${s.dash}`}>
          <div className={s.dashTop}>
            <Label dot>Demo store · last 30 days</Label>
          </div>
          <div className={s.stats}>
            <Stat label="Searches" value={SEEDED_TOTALS.searches} run={run} />
            <Stat label="Zero-result searches" value={ZERO} small={`${(SEEDED_TOTALS.zeroRate * 100).toFixed(1)}%`} run={run} delay={80} />
            <Stat label="Became carts" value={CARTS} small={`${PCT}%`} run={run} delay={160} />
          </div>
          <Reveal className={s.list} delay={200}>
            <Label dot="blue">From your searches on this page</Label>
            <div className="mt-3">
              {mine.length ? (
                mine.map((x) => (
                  <div key={x.id} className={s.rowL}>
                    <span className="truncate">{x.query}</span>
                    <b>
                      {x.results} {x.results === 1 ? "result" : "results"}
                    </b>
                    <b className={x.zeroResult ? s.zero : ""}>{x.zeroResult ? `→ ${x.recoveredTo ?? "logged"}` : carts(x.events.filter((e) => e.kind === "cart").length)}</b>
                  </div>
                ))
              ) : (
                <p className={s.empty}>Your searches on this page land here.</p>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
