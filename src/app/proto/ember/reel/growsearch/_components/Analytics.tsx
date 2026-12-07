"use client";

import { useId, useState, type CSSProperties } from "react";
import n from "../analytics.module.css";

/**
 * The owner's side of Growsearch, as the app shows it: its four analytics
 * pages (Overview, Searches, Journeys, Shopper demand), one at a time, in one
 * glass window. Every page name, metric name and label is the app's own.
 *
 * The searches are this page's own, run through the engine: which found
 * nothing, how many results each got, which product came first and which
 * shelf it sits on are all real. How often each was searched and what
 * shoppers did next is an example store's, and the window says so.
 */
export type LogRow = {
  q: string;
  /** How many products the engine returned. */
  found: number;
  /** Nothing matched; close alternatives were shown instead. */
  gap: boolean;
  /** The shelf (product type) of what came back first. */
  topic: string;
  /** The first product it returned. */
  first: string;
};
export type Budget = { price: number; fits: number };
export type Props = { rows: LogRow[]; budgets: Budget[]; ladder: number[]; products: number };

/* The example store: searches and clicks per query, in this page's order. */
const SAMPLE = [
  { searches: 212, clicks: 104, carts: 31 },
  { searches: 164, clicks: 71, carts: 22 },
  { searches: 131, clicks: 62, carts: 17 },
  { searches: 97, clicks: 45, carts: 14 },
  { searches: 74, clicks: 33, carts: 9 },
  { searches: 58, clicks: 9, carts: 0 },
  { searches: 41, clicks: 4, carts: 0 },
];
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

/* The shape of a month, per metric: a sparkline's points, 0 to 1. */
const SPARK = {
  searches: [0.32, 0.4, 0.36, 0.5, 0.46, 0.58, 0.52, 0.66, 0.6, 0.74, 0.7, 0.86],
  clicks: [0.44, 0.4, 0.5, 0.48, 0.56, 0.52, 0.62, 0.58, 0.66, 0.7, 0.68, 0.78],
  carts: [0.3, 0.36, 0.32, 0.42, 0.4, 0.38, 0.5, 0.46, 0.56, 0.52, 0.62, 0.66],
  misses: [0.8, 0.74, 0.78, 0.66, 0.7, 0.58, 0.6, 0.5, 0.46, 0.4, 0.42, 0.32],
};
function Spark({ values, miss }: { values: number[]; miss?: boolean }) {
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${26 - v * 24}`).join(" ");
  return (
    <svg className={n.spark} data-miss={miss ? "" : undefined} viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden>
      <polyline points={pts} fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/* When shoppers search: a lunch bump and an evening peak, fuller at the weekend. */
const rhythm = (day: number, hour: number) => {
  const bump = (at: number, wide: number) => Math.exp(-((hour - at) ** 2) / (2 * wide * wide));
  const v = (0.55 * bump(13, 2.2) + bump(20.5, 2.4)) * (day > 4 ? 1 : 0.72 + 0.06 * day);
  return Math.min(1, v);
};

const TABS = ["Overview", "Searches", "Journeys", "Shopper demand"] as const;

export default function Analytics({ rows, budgets, ladder, products }: Props) {
  const id = useId();
  const [tab, setTab] = useState(0);
  /* It walks its pages by itself until the reader picks one. */
  const [auto, setAuto] = useState(true);

  const data = rows.map((r, i) => ({ ...r, ...SAMPLE[i % SAMPLE.length] }));
  const total = data.reduce((a, r) => a + r.searches, 0);
  const clicked = data.reduce((a, r) => a + r.clicks, 0);
  const carted = data.reduce((a, r) => a + r.carts, 0);
  const missed = data.filter((r) => r.gap);
  const top = data.filter((r) => !r.gap).slice(0, 4);
  const max = Math.max(...data.map((r) => r.searches));
  const won = data.find((r) => !r.gap && r.carts > 0 && r.q.includes(" not ")) ?? data[0];
  const lost = missed[0];

  /* Topics: this page's searches, grouped by the shelf of what they returned. */
  const topics = [
    ...data.reduce((m, r) => m.set(r.topic, { searches: (m.get(r.topic)?.searches ?? 0) + r.searches, missed: (m.get(r.topic)?.missed ?? 0) + (r.gap ? r.searches : 0) }), new Map<string, { searches: number; missed: number }>()),
  ]
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.searches - a.searches);
  const topicMax = Math.max(...topics.map((t) => t.searches));
  const priceMax = ladder.length - 1;

  const pick = (i: number) => {
    setAuto(false);
    setTab(i);
  };
  const onKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = (tab + step + TABS.length) % TABS.length;
    pick(to);
    e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")[to]?.focus();
  };

  return (
    <div className={n.win}>
      <div className={n.bar}>
        <div className={n.tabs} role="tablist" aria-label="Growsearch analytics" onKeyDown={onKeys}>
          {TABS.map((name, i) => (
            <button key={name} type="button" role="tab" id={`${id}-t${i}`} aria-selected={tab === i} aria-controls={`${id}-p${i}`} tabIndex={tab === i ? 0 : -1} className={n.tab} onClick={() => pick(i)}>
              {name}
              {tab === i && auto ? <i className={n.prog} aria-hidden onAnimationEnd={() => setTab((t) => (t + 1) % TABS.length)} /> : null}
            </button>
          ))}
        </div>
        <p className={n.sample}>
          <b>Example store</b>
          <span>Last 30 days</span>
        </p>
      </div>

      <div className={n.panels}>
        {/* Overview */}
        <div role="tabpanel" id={`${id}-p0`} aria-labelledby={`${id}-t0`} className={n.panel} data-on={tab === 0 ? "" : undefined} inert={tab !== 0}>
          <ul className={n.kpis}>
            {[
              { name: "Searches", value: total.toLocaleString("en-US"), spark: SPARK.searches },
              { name: "Click-through rate", value: `${pct(clicked, total)}%`, spark: SPARK.clicks },
              { name: "Add-to-cart rate", value: `${pct(carted, total)}%`, spark: SPARK.carts },
              {
                name: "No-result rate",
                value: `${pct(
                  missed.reduce((a, r) => a + r.searches, 0),
                  total,
                )}%`,
                spark: SPARK.misses,
                miss: true,
              },
            ].map((k, i) => (
              <li key={k.name} className={n.kpi} style={{ "--k": i } as CSSProperties}>
                <span className={n.label}>{k.name}</span>
                <span className={n.value}>{k.value}</span>
                <Spark values={k.spark} miss={k.miss} />
              </li>
            ))}
          </ul>
          <div className={n.halves}>
            <div className={n.card} style={{ "--k": 4 } as CSSProperties}>
              <p className={n.label}>Top searches</p>
              <ol className={n.bars}>
                {top.map((r) => (
                  <li key={r.q} style={{ "--w": r.searches / max } as CSSProperties}>
                    <span>{r.q}</span>
                    <b>{r.searches}</b>
                  </li>
                ))}
              </ol>
            </div>
            <div className={n.card} style={{ "--k": 5 } as CSSProperties}>
              <p className={n.label}>Searches with no results</p>
              <ol className={`${n.bars} ${n.miss}`}>
                {missed.map((r) => (
                  <li key={r.q} style={{ "--w": r.searches / max } as CSSProperties}>
                    <span>{r.q}</span>
                    <b>{r.searches}</b>
                  </li>
                ))}
              </ol>
              {lost ? (
                <>
                  <p className={n.label}>Needs attention</p>
                  <p className={n.attn}>
                    <span className={n.badge} data-tone="critical">
                      No results
                    </span>
                    “{lost.q}” has no exact match
                  </p>
                </>
              ) : null}
            </div>
          </div>
        </div>

        {/* Searches */}
        <div role="tabpanel" id={`${id}-p1`} aria-labelledby={`${id}-t1`} className={n.panel} data-on={tab === 1 ? "" : undefined} inert={tab !== 1}>
          <ul className={n.filters} aria-hidden>
            {["All", "No results", "No clicks", "Questions"].map((f, i) => (
              <li key={f} data-on={i === 0 ? "" : undefined}>
                {f}
              </li>
            ))}
          </ul>
          <table className={n.table}>
            <thead>
              <tr>
                <th scope="col">Search</th>
                <th scope="col" />
                <th scope="col">Searches</th>
                <th scope="col">Click rate</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r, i) => {
                const status = r.gap ? { label: "No results", tone: "critical" } : r.clicks === 0 ? { label: "No clicks", tone: "warning" } : r.carts / r.searches > 0.125 ? { label: "Added to cart", tone: "success" } : null;
                return (
                  <tr key={r.q} data-gap={r.gap ? "" : undefined} style={{ "--k": i } as CSSProperties}>
                    <th scope="row">{r.q}</th>
                    <td>
                      {status ? (
                        <span className={n.badge} data-tone={status.tone}>
                          {status.label}
                        </span>
                      ) : null}
                    </td>
                    <td>{r.searches}</td>
                    <td>{pct(r.clicks, r.searches)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Journeys */}
        <div role="tabpanel" id={`${id}-p2`} aria-labelledby={`${id}-t2`} className={n.panel} data-on={tab === 2 ? "" : undefined} inert={tab !== 2}>
          <div className={n.halves}>
            {[
              won && {
                key: "won",
                q: won.q,
                end: { label: "Added to cart", tone: "success" },
                steps: [
                  { label: "Typed", text: won.q },
                  { label: "Results shown", text: `${won.found} results` },
                  { label: "Opened", text: won.first, sub: "Result 1" },
                  { label: "Added to cart", text: won.first, good: true },
                ],
              },
              lost && {
                key: "lost",
                q: lost.q,
                end: { label: "Left without opening a product", tone: "critical" },
                steps: [
                  { label: "Typed", text: lost.q },
                  { label: "No results", text: `${lost.found} close matches shown`, bad: true },
                ],
              },
            ]
              .filter((j) => !!j)
              .map((j, c) => (
                <div key={j.key} className={`${n.card} ${n.journey}`} style={{ "--k": c * 2 } as CSSProperties}>
                  <p className={n.jq}>{j.q}</p>
                  <ol className={n.steps}>
                    {j.steps.map((st, i) => (
                      <li key={st.label} data-good={"good" in st ? "" : undefined} data-bad={"bad" in st ? "" : undefined} style={{ "--k": c * 2 + i + 1 } as CSSProperties}>
                        <span className={n.label}>{st.label}</span>
                        <span className={n.stepText}>{st.text}</span>
                        {"sub" in st ? <span className={n.stepSub}>{st.sub}</span> : null}
                      </li>
                    ))}
                  </ol>
                  <span className={n.badge} data-tone={j.end.tone}>
                    {j.end.label}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Shopper demand */}
        <div role="tabpanel" id={`${id}-p3`} aria-labelledby={`${id}-t3`} className={n.panel} data-on={tab === 3 ? "" : undefined} inert={tab !== 3}>
          <div className={`${n.card} ${n.wide}`} style={{ "--k": 0 } as CSSProperties}>
            <p className={n.label}>What shoppers are looking for</p>
            <ul className={n.topics}>
              {topics.map((t) => (
                <li key={t.name}>
                  <i style={{ "--s": Math.sqrt(t.searches / topicMax), "--m": `${(t.missed / t.searches) * 100}%` } as CSSProperties} aria-hidden />
                  <span>{t.name}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={n.halves}>
            <div className={n.card} style={{ "--k": 1 } as CSSProperties}>
              <p className={n.label}>When shoppers search</p>
              <svg className={n.rhythm} viewBox="0 0 268 86" role="img" aria-label="Searches by day and hour">
                {DAYS.map((d, row) => (
                  <g key={d}>
                    <text x="0" y={row * 12 + 9}>
                      {d}
                    </text>
                    {Array.from({ length: 24 }, (_, h) => {
                      const v = rhythm(row, h);
                      return <circle key={h} cx={32 + h * 10} cy={row * 12 + 6} r={0.9 + v * 3.6} opacity={0.22 + v * 0.78} />;
                    })}
                  </g>
                ))}
              </svg>
            </div>
            <div className={n.card} style={{ "--k": 2 } as CSSProperties}>
              <p className={n.label}>Shopper budgets</p>
              <svg className={n.ladder} viewBox="0 0 200 70" role="img" aria-label={`Budgets shoppers typed: ${budgets.map((b) => `under $${b.price}, ${b.fits} products fit`).join("; ")}`}>
                <polyline points={ladder.map((c, p) => `${(p / priceMax) * 200},${64 - (c / products) * 56}`).join(" ")} fill="none" vectorEffect="non-scaling-stroke" />
                {budgets.map((b) => (
                  <g key={b.price} transform={`translate(${(b.price / priceMax) * 200} ${64 - (b.fits / products) * 56})`}>
                    <circle r="4.5" />
                    <text y="-9" textAnchor="middle">
                      ${b.price}
                    </text>
                  </g>
                ))}
              </svg>
              <p className={n.note}>Every budget shoppers typed has products to match.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
