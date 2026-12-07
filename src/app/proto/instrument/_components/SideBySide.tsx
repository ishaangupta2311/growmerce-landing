"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_LABEL, PRODUCTS, productImage, type Product } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { productName } from "./ProductCard";

const QUERIES = ["linen shirt but not white", "skincare under $20", "hedphones", "kava drinks", "something warm for a rainy commute"];

/**
 * What a keyword index does with the sentence: every word has to appear in a
 * product's title or type. No synonyms, no price, no "not", no typo repair.
 */
function native(q: string): Product[] {
  const words = q.toLowerCase().replace(/[^a-z0-9$ ]/g, " ").split(/\s+/).filter(Boolean);
  return PRODUCTS.filter((p) => {
    const hay = `${p.name} ${CATEGORY_LABEL[p.category]}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

function Thumb({ p }: { p: Product }) {
  return (
    <div className="overflow-hidden rounded-[8px] border border-(--border) bg-(--surface) fade">
      <div className="relative aspect-square bg-[#EDE9E1]">
        <Image src={productImage(p.id)} alt="" fill sizes="120px" className="object-contain p-[10%]" />
      </div>
      <p className="truncate px-2 pt-1.5 text-[11.5px]">{productName(p)}</p>
      <p className="mono px-2 pb-2 text-[11px] text-(--text-2)">${p.price}</p>
    </div>
  );
}

export default function SideBySide() {
  const [q, setQ] = useState(QUERIES[0]);
  const [typed, setTyped] = useState("");
  const [done, setDone] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = reduce ? 0 : 38;
    timers.current.push(
      window.setTimeout(() => {
        setTyped("");
        setDone(false);
      }, 0),
    );
    for (let i = 1; i <= q.length; i++) timers.current.push(window.setTimeout(() => setTyped(q.slice(0, i)), 60 + i * step));
    timers.current.push(window.setTimeout(() => setDone(true), 60 + q.length * step + 260));
    return () => timers.current.forEach(clearTimeout);
  }, [q]);

  const left = native(q);
  const right = search(q);

  const panel = (title: string, body: React.ReactNode, accent: boolean) => (
    <div className={`overflow-hidden rounded-[14px] border bg-(--stage-2) ${accent ? "border-(--signal)/40" : "border-(--border)"}`}>
      <div className="flex items-center justify-between border-b border-(--border) px-4 py-3">
        <span className={`label text-[10.5px] ${accent ? "text-(--signal)" : "text-(--muted)"}`}>{title}</span>
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2 rounded-full bg-(--border)" />
          <span className="size-2 rounded-full bg-(--border)" />
          <span className="size-2 rounded-full bg-(--border)" />
        </span>
      </div>
      <div className="p-4">
        <div className="mono flex h-11 items-center rounded-[8px] border border-(--border) bg-(--surface) px-3 text-[13.5px]">
          {typed}
          {!done ? <span className="caret ml-0.5" /> : null}
        </div>
        <div className="mt-4 min-h-[300px]">{done ? body : null}</div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pick a query">
        {QUERIES.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={x === q}
            onClick={() => setQ(x)}
            className={`mono rounded-[6px] border px-3 py-2 text-[12.5px] transition-colors ${
              x === q ? "border-(--signal)/60 bg-(--signal-tint) text-(--signal)" : "border-(--border) text-(--text-2) hover:text-(--text)"
            }`}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {panel(
          "Native search",
          left.length ? (
            <div className="grid grid-cols-3 gap-2.5">
              {left.slice(0, 6).map((p) => (
                <Thumb key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <div className="grid min-h-[300px] place-items-center rounded-[10px] border border-dashed border-(--border) text-center fade">
              <div>
                <p className="mono text-[13px] text-(--bad)">0 results</p>
                <p className="mt-2 text-[14px] text-(--muted)">No results found for “{q}”.</p>
                <p className="mt-1 text-[13px] text-(--muted)">Check the spelling or use a different word.</p>
              </div>
            </div>
          ),
          false,
        )}
        {panel(
          "Growsearch",
          <div>
            <p className="text-[13.5px] text-(--text-2)">{right.message}</p>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {right.products.slice(0, 6).map((p) => (
                <Thumb key={p.id} p={p} />
              ))}
            </div>
          </div>,
          true,
        )}
      </div>
      <p className="mono mt-4 text-[11.5px] text-(--muted)">
        Left: every word must appear in a product title, as a keyword index works. Right: the Growsearch demo engine. Same 43-product catalogue.
      </p>
    </div>
  );
}
