"use client";

import { productImage } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { SEEDED_TOTALS } from "@/components/proto/search-log";
import { ArrowIcon, LensIcon } from "./icons";
import { Label } from "./ui";
import s from "./hero.module.css";

/* The hero's three glass cards. Every product comes from the demo engine so
   the cards and the live demo agree; the one figure is the seeded demo
   store's, and says so. */

const LINEN = search("linen shirt but not white");
const KAVA = search("kava drinks");
const CART_RATE = Math.round(SEEDED_TOTALS.addToCart * 100);
const SPARK = [30, 42, 38, 55, 50, 66, 62, 78, 84, 100];

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** `compact` is the phone version: a shorter label, no go button, and a query
    that wraps onto two lines ("linen shirt but / not white") instead of truncating. */
export function GrowsearchCard({ tiles = 3, compact = false, className = "" }: { tiles?: number; compact?: boolean; className?: string }) {
  return (
    <div className={`ln-glass ${s.cardIn} ${className}`}>
      <Label dot>{compact ? "Growsearch · live" : "Growsearch · live on Shopify"}</Label>
      <div className="ln-bar mt-3">
        <LensIcon className="text-(--electric)" strokeWidth={2} />
        <span className={compact ? "min-w-0" : "truncate"}>{LINEN.query}</span>
        {compact ? null : (
          <span className="ln-go">
            <ArrowIcon strokeWidth={2.4} />
          </span>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {LINEN.chips.map((c) => (
          <span key={c.label} className={`ln-chip ${c.kind === "exclude" ? "is-x" : ""}`}>
            {c.label}
          </span>
        ))}
        <span className={`ln-chip is-quiet ml-auto ${s.quiet}`}>{LINEN.products.length} matches</span>
      </div>
      <div className="mt-2.5 grid gap-2" style={{ gridTemplateColumns: `repeat(${tiles}, minmax(0, 1fr))` }}>
        {LINEN.products.slice(0, tiles).map((p) => (
          <div key={p.id} className="ln-tile">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={productImage(p.id)} alt={`${p.name}, ${p.colour}`} loading="lazy" />
            <span className="ln-price">${p.price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OrdersCard({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <div className={`ln-glass ${s.cardIn} ${className}`}>
      <Label dot>{compact ? "Demo store" : "Demo store · 30 days"}</Label>
      <p className={s.big}>{CART_RATE}%</p>
      <p className={s.bigSub}>searches that became carts</p>
      <div className={s.spark} aria-hidden>
        {SPARK.map((h, i) => (
          <b key={i} style={{ height: `${h}%`, animationDelay: `${i * 60}ms` }} />
        ))}
      </div>
    </div>
  );
}

export function DeadEndCard({ className = "" }: { className?: string }) {
  return (
    <div className={`ln-glass ${s.cardIn} ${className}`}>
      <Label>Never a dead end</Label>
      <div className="ln-bar mt-2.5 h-9 text-[13px]">
        <LensIcon className="text-(--electric)" strokeWidth={2} />
        {KAVA.query}
        <span className={s.stock}>0 in stock</span>
      </div>
      <div className={`${s.row} mt-2.5 text-[12.5px] whitespace-nowrap text-(--mist)`}>
        Nearest shelf
        <b className="ml-auto font-medium text-(--ice)">{cap(KAVA.recovery?.offered ?? "")} →</b>
      </div>
    </div>
  );
}
