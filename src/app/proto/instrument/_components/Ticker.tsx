"use client";

import { useSearchLog, type LoggedSearch } from "@/components/proto/search-log";

/* What the merchant's ledger would have printed in the last few minutes. */
const SEEDED: string[] = [
  `12:04:31  SEARCH “linen shirt but not white”  →  4 RESULTS  →  CLICK Linen Shirt, sage  →  ADD TO CART $34.00  →  CHECKOUT`,
  `12:05:02  SEARCH “kava drinks”  →  0 EXACT  →  NEAREST calming botanical drinks  →  ADD TO CART $4.00`,
  `12:05:40  SEARCH “gift for someone who loves coffee”  →  6 RESULTS  →  CLICK Hand Coffee Grinder`,
  `12:06:13  SEARCH “sunglases”  →  FIXED sunglasses  →  2 RESULTS  →  ADD TO CART $45.00`,
  `12:06:58  SEARCH “something warm for a rainy commute”  →  3 RESULTS  →  ADD TO CART $129.00  →  CHECKOUT`,
  `12:07:21  SEARCH “skincare under $20”  →  3 RESULTS  →  REFINE “cheapest first”  →  ADD TO CART $9.00`,
];

const time = (t: number) => new Date(t).toLocaleTimeString("en-GB", { hour12: false });

function line(s: LoggedSearch) {
  const parts = [`${time(s.at)}  YOU  SEARCH “${s.query}”`];
  parts.push(s.zeroResult ? (s.recoveredTo ? `0 EXACT  →  NEAREST ${s.recoveredTo}` : "0 RESULTS") : `${s.results} RESULTS`);
  for (const e of s.events) parts.push(e.kind === "cart" ? `ADD TO CART $${e.price.toFixed(2)}` : `CLICK ${e.name}`);
  return parts.join("  →  ");
}

export default function Ticker({ className = "" }: { className?: string }) {
  // Select the stable array, derive outside: a selector that builds a new
  // array every call makes zustand v5 re-render forever.
  const searches = useSearchLog((s) => s.searches);
  const mine = searches.filter((x) => x.mine).slice(0, 6);
  const items = [...mine.map(line), ...SEEDED];
  const row = (aria: boolean) => (
    <div className="flex shrink-0 gap-12 pr-12" aria-hidden={aria || undefined}>
      {items.map((t, i) => (
        <span key={i} className={`whitespace-pre ${t.includes("  YOU  ") ? "text-(--text)" : ""}`}>
          {t}
        </span>
      ))}
    </div>
  );
  return (
    <div className={`relative h-[38px] overflow-hidden border-t border-(--hair) bg-(--stage)/85 backdrop-blur-sm ${className}`}>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center bg-(--stage) pr-3 pl-5 sm:pl-10">
        <span className="label flex items-center gap-2 text-[10.5px] text-(--muted)">
          <span className="size-1.5 rounded-full bg-(--good)" />
          Live ledger
        </span>
      </div>
      <div
        className="ticker mono flex h-full w-max items-center text-[12px] tracking-[0.04em] text-(--muted)"
        style={{ ["--ticker-duration" as string]: `${Math.max(50, items.length * 11)}s` }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
