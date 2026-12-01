"use client";

import { useState } from "react";
import { SEEDED_TERMS, useSearchLog, type LoggedSearch, type TopTerm } from "@/components/proto/search-log";
import { useMounted } from "@/components/proto/useDemoSearch";
import CountUp from "./CountUp";
import Reveal from "./Reveal";

/* The demo store's month, scaled for the 7 / 30 / 90-day control. */
const RANGES = [
  { k: "7D", label: "Last 7 days", f: 0.24 },
  { k: "30D", label: "Last 30 days", f: 1 },
  { k: "90D", label: "Last 90 days", f: 2.9 },
] as const;

/* Revenue is all search-attributed revenue; the eight top searches below
   account for about 87% of it. */
const BASE = { searches: 4912, revenue: 48960, atc: 0.184, zero: 0.043 };

const FIXES = [
  { level: "fix", term: "kava drinks", note: "398 searches, no exact match. You stock 3 calming botanical drinks; consider a kava line." },
  { level: "fix", term: "sandals", note: "254 searches, 0 exact. Nearest shelf (summer sneakers) converts at 7%." },
  { level: "check", term: "strip", note: "2 searches, no exact match. Consider adding the product or a synonym." },
  { level: "check", term: "gift for a coffee lover", note: "840 searches; p95 response 640 ms. Worth a look at the slowest variant." },
] as const;

type Row = { key: string; term: string; searches: number; ctr: number | null; carts: number; revenue: number; zero: boolean; mine?: LoggedSearch };

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const clock = (t: number) => new Date(t).toLocaleTimeString("en-GB", { hour12: false });

function journeyFor(row: Row): { at: string; kind: string; text: string }[] {
  if (row.mine) {
    const s = row.mine;
    const out = [
      { at: clock(s.at), kind: "search", text: `searched “${s.query}”` },
      { at: clock(s.at + 400), kind: "reply", text: `assistant: ${s.reply ?? `${s.results} results`}` },
    ];
    for (const e of s.events) out.push({ at: clock(e.at), kind: e.kind, text: e.kind === "cart" ? `added ${e.name} to cart, $${e.price}` : `opened ${e.name}` });
    if (!s.events.length) out.push({ at: "—", kind: "idle", text: "no click yet. Add something from the results and it lands here." });
    return out;
  }
  const t = row.term;
  if (t === "kava drinks")
    return [
      { at: "09:12:04", kind: "search", text: "searched “kava drinks”" },
      { at: "09:12:04", kind: "reply", text: "assistant: we don't stock kava. Closest: calming botanical drinks." },
      { at: "09:12:19", kind: "click", text: "opened Botanical Seltzer, Hibiscus" },
      { at: "09:12:30", kind: "cart", text: "added to cart, $4" },
      { at: "09:14:02", kind: "checkout", text: "checked out, $16 (4 cans)" },
    ];
  return [
    { at: "12:04:31", kind: "search", text: `searched “${t === "linen shirt" ? "linen shirt but not white" : t}”` },
    { at: "12:04:32", kind: "reply", text: t === "linen shirt" ? "assistant: 4 matches, none in white." : "assistant: 6 matches." },
    { at: "12:04:41", kind: "click", text: t === "linen shirt" ? "opened Linen Shirt, sage" : "opened the first result" },
    { at: "12:04:55", kind: "cart", text: t === "linen shirt" ? "added to cart, $34" : "added to cart" },
    { at: "12:06:10", kind: "checkout", text: "checked out" },
  ];
}

export default function Ledger({ id = "ledger", standalone = false }: { id?: string; standalone?: boolean }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>(RANGES[1]);
  const mounted = useMounted();
  const searches = useSearchLog((s) => s.searches);
  const mine = mounted ? searches.filter((s) => s.mine) : [];
  const [picked, setPicked] = useState<string>("seed-linen shirt");

  const f = range.f;
  const seeded: Row[] = SEEDED_TERMS.map((t: TopTerm) => ({
    key: `seed-${t.term}`,
    term: t.term,
    searches: Math.max(1, Math.round(t.searches * f)),
    ctr: t.ctr,
    carts: Math.round(t.carts * f),
    revenue: t.revenue * f,
    zero: t.zero,
  }));
  const own: Row[] = mine.slice(0, 5).map((s) => ({
    key: s.id,
    term: s.query,
    searches: 1,
    ctr: null,
    carts: s.events.filter((e) => e.kind === "cart").length,
    revenue: s.events.filter((e) => e.kind === "cart").reduce((a, e) => a + e.price, 0),
    zero: s.zeroResult,
    mine: s,
  }));
  const all = [...own, ...seeded];
  const current = all.find((r) => r.key === picked) ?? seeded[0];
  const journey = journeyFor(current);
  const myZero = mine.filter((s) => s.zeroResult).slice(0, 2);

  return (
    <section id={id} className="paper scroll-mt-16">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 lg:py-28">
        {!standalone ? (
          <Reveal className="max-w-[720px]">
            <p className="label text-(--paper-2)">The merchant&apos;s side</p>
            <h2 className="h2 mt-4">Every search, on the record.</h2>
            <p className="mt-4 text-[17px] leading-[1.6] text-(--paper-2)">
              Search-attributed revenue, the searches that found nothing, a replay of every journey, and a ranked list of
              what to fix first. The searches you just ran are already in it.
            </p>
          </Reveal>
        ) : null}

        <Reveal className="mt-12 overflow-hidden rounded-[20px] border border-(--paper-line) bg-(--paper-card)">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--paper-line) px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="size-2 rounded-full bg-(--paper-good)" />
              <p className="text-[15px] font-medium">Search insights</p>
              <p className="mono hidden text-[12.5px] text-(--paper-2) sm:block">northfield-general.myshopify.com</p>
            </div>
            <div role="group" aria-label="Date range" className="flex rounded-[8px] border border-(--paper-line) p-0.5">
              {RANGES.map((r) => (
                <button
                  key={r.k}
                  type="button"
                  aria-pressed={r.k === range.k}
                  onClick={() => setRange(r)}
                  className={`mono rounded-[6px] px-3 py-1.5 text-[12px] transition-colors ${
                    r.k === range.k ? "bg-(--paper-text) text-(--paper)" : "text-(--paper-2) hover:text-(--paper-text)"
                  }`}
                >
                  {r.k}
                </button>
              ))}
            </div>
          </div>

          {/* KPIs */}
          <dl className="grid grid-cols-2 border-b border-(--paper-line) lg:grid-cols-4">
            {[
              { k: "Searches", v: BASE.searches * f, fmt: (n: number) => Math.round(n).toLocaleString("en-US"), d: "+12% vs previous" },
              { k: "Search-attributed revenue", v: BASE.revenue * f, fmt: usd, d: "via Shopify Web Pixel", hi: true },
              { k: "Add-to-cart from search", v: BASE.atc * 100, fmt: (n: number) => `${n.toFixed(1)}%`, d: "store average 6.2%" },
              { k: "Zero-result rate", v: BASE.zero * 100, fmt: (n: number) => `${n.toFixed(1)}%`, d: "was 31% on native search" },
            ].map((m, i) => (
              <div key={m.k} className={`px-5 py-6 sm:px-6 ${i % 2 ? "border-l" : ""} ${i >= 2 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""} border-(--paper-line)`}>
                <dt className="label text-[10.5px] leading-[1.4] text-(--paper-2)">{m.k}</dt>
                <dd className="mt-3">
                  <CountUp value={m.v} format={m.fmt} className={`mono block text-[clamp(24px,2.6vw,32px)] leading-none ${m.hi ? "text-(--paper-text)" : ""}`} />
                  <span className="mono mt-2 block text-[11.5px] text-(--paper-2)">{m.d}</span>
                </dd>
                {m.hi ? <span aria-hidden className="mt-3 block h-[3px] w-10 bg-(--paper-signal)" /> : null}
              </div>
            ))}
          </dl>

          <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            {/* Top searches */}
            <div className="min-w-0 border-b border-(--paper-line) lg:border-r lg:border-b-0">
              <div className="flex items-center justify-between px-5 pt-5 sm:px-6">
                <p className="text-[15px] font-medium">Top searches</p>
                <p className="mono text-[11.5px] text-(--paper-2)">{range.label}</p>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left">
                  <thead>
                    <tr className="label text-[10px] text-(--paper-2)">
                      <th className="px-5 py-2 font-medium sm:px-6">Query</th>
                      <th className="px-3 py-2 text-right font-medium">Searches</th>
                      <th className="px-3 py-2 text-right font-medium">CTR</th>
                      <th className="px-3 py-2 text-right font-medium">Carts</th>
                      <th className="px-5 py-2 text-right font-medium sm:px-6">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="mono text-[13px]">
                    <tr>
                      <td colSpan={5} className="border-t border-(--paper-line) bg-[#faf6e4] px-5 py-2 text-[11px] tracking-[0.12em] text-[#6f5c06] uppercase sm:px-6">
                        From your searches on this page
                      </td>
                    </tr>
                    {own.length ? (
                      own.map((r) => <LedgerRow key={r.key} r={r} active={r.key === current.key} onPick={() => setPicked(r.key)} />)
                    ) : (
                      <tr>
                        <td colSpan={5} className="border-t border-(--paper-line) px-5 py-4 font-sans text-[14px] text-(--paper-2) sm:px-6">
                          Type something into the search bar at the top of the page. It shows up here, the way it would for
                          a merchant.
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td colSpan={5} className="border-t border-(--paper-line) bg-(--paper) px-5 py-2 text-[11px] tracking-[0.12em] text-(--paper-2) uppercase sm:px-6">
                        The demo store, {range.label.toLowerCase()}
                      </td>
                    </tr>
                    {seeded.map((r) => (
                      <LedgerRow key={r.key} r={r} active={r.key === current.key} onPick={() => setPicked(r.key)} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Fix first + journey */}
            <div className="min-w-0">
              <div className="px-5 pt-5 pb-2 sm:px-6">
                <p className="text-[15px] font-medium">What to fix first</p>
                <ol className="mt-4 grid gap-2.5">
                  {myZero.map((s) => (
                    <li key={s.id} className="rounded-[10px] border border-[#ecd28a] bg-[#fdf8e7] p-3.5 fade">
                      <div className="flex items-center gap-2">
                        <span className="label rounded-[4px] bg-(--paper-text) px-1.5 py-1 text-[9.5px] text-(--paper)">Just now</span>
                        <span className="mono text-[13px]">“{s.query}”</span>
                      </div>
                      <p className="mt-2 text-[13.5px] leading-snug text-(--paper-2)">
                        No exact match{s.recoveredTo ? `; shoppers were offered ${s.recoveredTo}` : ""}. Logged as demand.
                      </p>
                    </li>
                  ))}
                  {FIXES.slice(0, 4 - Math.min(2, myZero.length)).map((x) => (
                    <li key={x.term} className="rounded-[10px] border border-(--paper-line) p-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`label rounded-[4px] px-1.5 py-1 text-[9.5px] ${
                            x.level === "fix" ? "bg-[#f6e1dc] text-(--paper-bad)" : "bg-[#f1ead0] text-[#6f5c06]"
                          }`}
                        >
                          {x.level === "fix" ? "Fix first" : "Worth checking"}
                        </span>
                        <span className="mono text-[13px]">“{x.term}”</span>
                      </div>
                      <p className="mt-2 text-[13.5px] leading-snug text-(--paper-2)">{x.note}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-3 border-t border-(--paper-line) px-5 pt-5 pb-6 sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[15px] font-medium">Journey replay</p>
                  <p className="mono truncate text-[11.5px] text-(--paper-2)">“{current.term}”</p>
                </div>
                <ol key={current.key} className="mono mt-4 grid gap-0 text-[12.5px]">
                  {journey.map((j, i) => (
                    <li key={i} className="grid grid-cols-[64px_1fr] gap-3 border-l-2 border-(--paper-line) py-1.5 pl-3 fade" style={{ animationDelay: `${i * 60}ms` }}>
                      <span className="text-(--paper-2)">{j.at}</span>
                      <span className={j.kind === "cart" || j.kind === "checkout" ? "text-(--paper-good)" : j.kind === "idle" ? "font-sans text-(--paper-2)" : ""}>{j.text}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-[12.5px] text-(--paper-2)">Click any search on the left to replay it.</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function LedgerRow({ r, active, onPick }: { r: Row; active: boolean; onPick: () => void }) {
  return (
    <tr
      onClick={onPick}
      className={`cursor-pointer border-t border-(--paper-line) transition-colors ${active ? "bg-[#faf9f6]" : "hover:bg-[#faf9f6]"}`}
    >
      <td className="relative px-5 py-2.5 sm:px-6">
        {active ? <span className="absolute inset-y-1 left-0 w-[2px] bg-(--paper-signal)" /> : null}
        <button type="button" onClick={onPick} className="flex max-w-[30ch] items-center gap-2 text-left">
          {r.zero ? <span className="size-1.5 shrink-0 rounded-full bg-(--paper-bad)" aria-label="zero results" /> : null}
          <span className="truncate">{r.term}</span>
          {r.mine ? <span className="label shrink-0 rounded-[3px] bg-(--paper-text) px-1 py-0.5 text-[9px] text-(--paper)">Just now</span> : null}
        </button>
      </td>
      <td className="px-3 py-2.5 text-right">{r.searches.toLocaleString("en-US")}</td>
      <td className="px-3 py-2.5 text-right text-(--paper-2)">{r.ctr === null ? "—" : pct(r.ctr)}</td>
      <td className="px-3 py-2.5 text-right">{r.carts}</td>
      <td className="px-5 py-2.5 text-right sm:px-6">{r.zero && !r.revenue ? <span className="text-(--paper-bad)">0 results</span> : usd(r.revenue)}</td>
    </tr>
  );
}
