"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SEEDED_JOURNEY, SEEDED_TERMS, SEEDED_TOTALS, useSearchLog, type LoggedSearch } from "@/components/proto/search-log";
import { useCountUp, useInView, useMounted } from "./motion";
import styles from "../shopfront.module.css";

/**
 * S5. The merchant's side, as live DOM. The first group in "Top searches" is
 * the visitor's own searches from the panels on this page, which is the
 * argument of the whole site: type "kava drinks" up there, see it down here
 * with "consider stocking".
 */

type Range = "7" | "30" | "90";

const KPIS: Record<Range, { searches: number; revenue: number; atc: number; zero: number }> = {
  "7": { searches: 1130, revenue: 9860, atc: 17.9, zero: 4.6 },
  "30": { searches: SEEDED_TOTALS.searches, revenue: 42723, atc: 18.4, zero: SEEDED_TOTALS.zeroRate * 100 },
  "90": { searches: 15227, revenue: 131440, atc: 18.1, zero: 5.1 },
};

type JourneyStep = { at: string; kind: "search" | "reply" | "click" | "cart" | "checkout" | "none"; text: string };

const SEEDED_JOURNEYS: Record<string, JourneyStep[]> = {
  "linen shirt": SEEDED_JOURNEY,
  "gift for a coffee lover": [
    { at: "09:12:04", kind: "search", text: "searched “gift for a coffee lover”" },
    { at: "09:12:05", kind: "reply", text: "assistant: 6 matches." },
    { at: "09:12:30", kind: "click", text: "opened Hand Coffee Grinder" },
    { at: "09:13:02", kind: "cart", text: "added to cart, $65" },
    { at: "09:15:48", kind: "checkout", text: "checked out, $65" },
  ],
  "rain jacket": [
    { at: "17:40:11", kind: "search", text: "searched “rain jacket”" },
    { at: "17:40:12", kind: "reply", text: "assistant: 2 matches." },
    { at: "17:40:25", kind: "click", text: "opened Waterproof Rain Jacket" },
    { at: "17:41:03", kind: "cart", text: "added to cart, $89" },
    { at: "17:43:20", kind: "checkout", text: "checked out, $89" },
  ],
  "kava drinks": [
    { at: "21:02:50", kind: "search", text: "searched “kava drinks”" },
    { at: "21:02:51", kind: "reply", text: "assistant: we don't stock kava; closest: calming botanical drinks." },
    { at: "21:03:14", kind: "click", text: "opened Botanical Seltzer, Ginger Lime" },
    { at: "21:03:40", kind: "cart", text: "added 3 to cart, $12" },
    { at: "21:05:02", kind: "checkout", text: "checked out, $12" },
  ],
  "skincare under 20": [
    { at: "13:21:08", kind: "search", text: "searched “skincare under 20”" },
    { at: "13:21:09", kind: "reply", text: "assistant: 3 matches, all under $20." },
    { at: "13:21:31", kind: "click", text: "opened SPF 50 Daily Fluid" },
    { at: "13:21:55", kind: "cart", text: "added to cart, $19" },
    { at: "13:24:10", kind: "checkout", text: "checked out, $19" },
  ],
  sandals: [
    { at: "15:08:42", kind: "search", text: "searched “sandals”" },
    { at: "15:08:43", kind: "reply", text: "assistant: we don't stock sandals; closest: summer sneakers." },
    { at: "15:09:01", kind: "click", text: "opened Everyday Running Shoe, white" },
    { at: "15:09:20", kind: "none", text: "left without adding" },
    { at: "", kind: "none", text: "no checkout" },
  ],
  "noise cancelling headphones": [
    { at: "11:55:27", kind: "search", text: "searched “noise cancelling headphones”" },
    { at: "11:55:28", kind: "reply", text: "assistant: 1 match." },
    { at: "11:55:40", kind: "click", text: "opened Noise-Cancelling Headphones" },
    { at: "11:56:12", kind: "cart", text: "added to cart, $199" },
    { at: "11:58:33", kind: "checkout", text: "checked out, $199" },
  ],
  strip: [
    { at: "08:30:15", kind: "search", text: "searched “strip”" },
    { at: "08:30:16", kind: "reply", text: "assistant: no “strip” here yet; showing bestsellers." },
    { at: "08:30:22", kind: "none", text: "left" },
    { at: "", kind: "none", text: "no cart" },
    { at: "", kind: "none", text: "no checkout" },
  ],
};

const FIX_SEEDED = [
  { term: "kava drinks", searches: 398, note: "has no match · consider stocking: calming botanical drinks", level: "fix" as const },
  { term: "sandals", searches: 254, note: "has no match · consider stocking: breathable summer sneakers", level: "fix" as const },
  { term: "rain jacket", searches: 612, note: "34% skip the first result · check the ranking", level: "check" as const },
  { term: "strip", searches: 2, note: "has no match · probably a typo of “stripe”", level: "check" as const },
];

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const hhmmss = (t: number) => new Date(t).toLocaleTimeString("en-GB", { hour12: false });

function ago(t: number, now: number) {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  return m === 1 ? "1 min ago" : `${m} min ago`;
}

function ownJourney(s: LoggedSearch): JourneyStep[] {
  const steps: JourneyStep[] = [
    { at: hhmmss(s.at), kind: "search", text: `searched “${s.query}”` },
    { at: hhmmss(s.at + 600), kind: "reply", text: `assistant: ${s.reply ?? `${s.results} matches.`}` },
  ];
  const click = s.events.find((e) => e.kind === "click");
  const cart = s.events.find((e) => e.kind === "cart");
  steps.push(click ? { at: hhmmss(click.at), kind: "click", text: `opened ${click.name}` } : cart ? { at: hhmmss(cart.at), kind: "click", text: `opened ${cart.name}` } : { at: "", kind: "none", text: "no click yet" });
  steps.push(cart ? { at: hhmmss(cart.at), kind: "cart", text: `added to cart, $${cart.price}` } : { at: "", kind: "none", text: "nothing in the cart yet" });
  steps.push({ at: "", kind: "none", text: "no checkout, this is a demo" });
  return steps;
}

export default function Dashboard({ id }: { id?: string }) {
  const mounted = useMounted();
  const searches = useSearchLog((s) => s.searches);
  const mine = mounted ? searches.filter((s) => s.mine) : [];
  const [range, setRange] = useState<Range>("30");
  const [switching, setSwitching] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.25);

  // "just now" ages.
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(t);
  }, []);

  const pick = (r: Range) => {
    if (r === range) return;
    setSwitching(true);
    setRange(r);
    window.setTimeout(() => setSwitching(false), 160);
  };

  const k = KPIS[range];
  const scale = range === "7" ? 0.23 : range === "90" ? 3.1 : 1;

  const sel = selected ?? (mine[0] ? `own:${mine[0].id}` : "seed:linen shirt");
  const journey: JourneyStep[] = sel.startsWith("own:")
    ? (() => {
        const s = mine.find((x) => `own:${x.id}` === sel);
        return s ? ownJourney(s) : SEEDED_JOURNEYS["linen shirt"];
      })()
    : SEEDED_JOURNEYS[sel.slice(5)] ?? SEEDED_JOURNEYS["linen shirt"];
  const journeyTitle = sel.startsWith("own:") ? "your search, a moment ago" : "one shopper, last month";

  const ownZero = mine.filter((s) => s.zeroResult);

  return (
    <div ref={ref} id={id} className="panel p-6 max-md:p-4">
      {/* Top row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-(--ink-3)">Northfield General · Growsearch analytics</p>
          <p className="mt-2 text-[15px] text-(--ink-2)">Live from the search bar. Your own searches on this page are in the first group.</p>
        </div>
        <div className="seg" role="group" aria-label="Date range">
          {(["7", "30", "90"] as Range[]).map((r) => (
            <button key={r} type="button" aria-pressed={range === r} onClick={() => pick(r)}>
              {r} days
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Searches" value={k.searches} active={inView} switching={switching} format={(v) => Math.round(v).toLocaleString("en-US")} sub={`${Math.round(SEEDED_TOTALS.visitors * scale).toLocaleString("en-US")} visitors searched`} />
        <Kpi label="Search-attributed revenue" value={k.revenue} active={inView} switching={switching} format={money} sub="orders that began in the bar" />
        <Kpi label="Add-to-cart rate" value={k.atc} active={inView} switching={switching} format={(v) => `${v.toFixed(1)}%`} sub="from results, not from browsing" />
        <Kpi label="Zero-result rate" value={k.zero} active={inView} switching={switching} format={(v) => `${v.toFixed(1)}%`} sub={`was ${Math.round(SEEDED_TOTALS.zeroRateBefore * 100)}% on native search`} />
      </div>

      {/* Middle */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0">
          <div className="flex items-baseline justify-between">
            <h3 className="text-[16px] font-semibold">Top searches</h3>
            <span className="mono text-[11px] tracking-[0.08em] text-(--ink-3) uppercase">click a row to replay it</span>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Query</th>
                  <th className={styles.num}>Searches</th>
                  <th className={styles.num}>Carts</th>
                  <th className={styles.num}>Orders</th>
                </tr>
              </thead>
              <tbody>
                <tr className={styles.groupRow}>
                  <td colSpan={4}>
                    <span className="eyebrow text-(--green)">From your searches on this page</span>
                  </td>
                </tr>
                {mine.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-[14px] text-(--ink-3)">
                      Type something in the search bar above and it will show up here.
                    </td>
                  </tr>
                ) : (
                  mine.slice(0, 6).map((s, i) => {
                    const carts = s.events.filter((e) => e.kind === "cart").length;
                    const key = `own:${s.id}`;
                    return (
                      <tr key={s.id} className={`${styles.trow} ${styles.rowIn}`} aria-selected={sel === key} onClick={() => setSelected(key)} tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSelected(key))} style={{ "--delay": `${i * 30}ms` } as CSSProperties}>
                        <td>
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-(--ink)">{s.query}</span>
                            {s.zeroResult ? <span className="pill pill-red">no match</span> : null}
                            <span className="pill pill-green">{ago(s.at, now)}</span>
                          </span>
                          {s.zeroResult && s.recoveredTo ? <span className="mt-1 block text-[12.5px] text-(--ink-3)">offered: {s.recoveredTo}</span> : null}
                        </td>
                        <td className={styles.num}>1</td>
                        <td className={styles.num}>{carts}</td>
                        <td className={`${styles.num} text-(--ink-3)`}>—</td>
                      </tr>
                    );
                  })
                )}
                <tr className={styles.groupRow}>
                  <td colSpan={4}>
                    <span className="eyebrow text-(--ink-3)">Last {range} days · sample data</span>
                  </td>
                </tr>
                {SEEDED_TERMS.map((t, i) => {
                  const key = `seed:${t.term}`;
                  const n = Math.max(1, Math.round(t.searches * scale));
                  const carts = Math.round(t.carts * scale);
                  const orders = Math.round(carts * 0.36);
                  return (
                    <tr key={t.term} className={`${styles.trow} ${styles.rowIn}`} aria-selected={sel === key} onClick={() => setSelected(key)} tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSelected(key))} style={{ "--delay": `${i * 30}ms` } as CSSProperties}>
                      <td>
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-(--ink)">{t.term}</span>
                          {t.zero ? <span className="pill pill-red">no match</span> : null}
                        </span>
                      </td>
                      <td className={styles.num}>{n.toLocaleString("en-US")}</td>
                      <td className={styles.num}>{carts}</td>
                      <td className={styles.num}>{orders}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="min-w-0 rounded-[16px] border border-(--line) bg-(--paper) p-5">
          <h3 className="text-[16px] font-semibold">What to fix first</h3>
          <div className="mt-2">
            {ownZero.slice(0, 2).map((s, i) => (
              <div key={s.id} className={styles.fixItem} style={{ "--delay": `${i * 60}ms` } as CSSProperties}>
                <span className={styles.fixRank}>{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-[14px] leading-[1.4]">
                    <span className="font-medium">“{s.query}”</span> has no match · 1 search
                    {s.recoveredTo ? <> · offered: {s.recoveredTo}</> : null}
                  </p>
                  <span className="pill pill-green mt-2">Just now</span>
                </div>
              </div>
            ))}
            {/* A term the visitor just searched is not listed twice. */}
            {FIX_SEEDED.filter((f) => !ownZero.some((s) => s.query.trim().toLowerCase() === f.term)).map((f, i) => (
              <div key={f.term} className={styles.fixItem} style={{ "--delay": `${(i + ownZero.length) * 60}ms` } as CSSProperties}>
                <span className={styles.fixRank}>{i + 1 + Math.min(2, ownZero.length)}</span>
                <div className="min-w-0">
                  <p className="text-[14px] leading-[1.4]">
                    <span className="font-medium">“{f.term}”</span> {f.note} · {Math.max(1, Math.round(f.searches * scale)).toLocaleString("en-US")} searches
                  </p>
                  <span className={`pill mt-2 ${f.level === "fix" ? "pill-red" : "pill-amber"}`}>{f.level === "fix" ? "Fix first" : "Worth checking"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Journey */}
      <div className="mt-6 rounded-[16px] border border-(--line) p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[16px] font-semibold">Journey replay</h3>
          <span className="mono text-[11px] tracking-[0.08em] text-(--ink-3) uppercase">{journeyTitle}</span>
        </div>
        <div key={sel} className={`${styles.journey} mt-5`}>
          {journey.map((j, i) => (
            <div key={i} className={styles.jstep} data-kind={j.kind} style={{ "--delay": `${i * 60}ms` } as CSSProperties}>
              <span className={styles.jdot} />
              <div className="md:mt-3">
                <p className="mono text-[11px] text-(--ink-3)">{j.at || "—"}</p>
                <p className={`mt-1 text-[13.5px] leading-[1.4] ${j.kind === "none" ? "text-(--ink-3)" : "text-(--ink)"}`}>{j.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, active, switching, format, sub }: { label: string; value: number; active: boolean; switching: boolean; format: (v: number) => string; sub: string }) {
  const v = useCountUp(value, active);
  return (
    <div className={styles.kpi}>
      <p className="eyebrow text-(--ink-3)">{label}</p>
      <p className={styles.kpiNum} data-switching={switching}>
        {format(v)}
      </p>
      <p className={styles.kpiDelta}>{sub}</p>
    </div>
  );
}
