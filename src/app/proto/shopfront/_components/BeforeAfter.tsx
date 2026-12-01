"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { CATEGORY_LABEL, PRODUCTS, productImage, type Product } from "@/components/proto/catalog";
import { SAMPLE_QUERIES, search } from "@/components/proto/search-engine";
import ProductCard from "./ProductCard";
import XRay from "./XRay";
import { Star } from "./icons";
import styles from "../shopfront.module.css";

/**
 * The compare page's hero: the same query run through keyword search and
 * through Growsearch, under a draggable divider.
 *
 * The left side is a simulation of what a default theme's search does, and
 * says so: the words must appear in the product's title, type or colour;
 * price is not read; "not" is just another word. It is not a screenshot of
 * any vendor's product and quotes nobody's numbers.
 */

const STOP = new Set("a an the and or for of to in on with my me i some something someone who loves love but not no without under over than less more only also".split(" "));

function nativeSearch(q: string): Product[] {
  const words = q
    .toLowerCase()
    .replace(/[^a-z0-9$ ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w));
  if (!words.length) return [];
  const hay = (p: Product) => `${p.name} ${CATEGORY_LABEL[p.category]} ${p.category} ${p.colour}`.toLowerCase();
  const scored = PRODUCTS.map((p) => {
    const h = hay(p);
    const hits = words.filter((w) => new RegExp(`\\b${w.replace("$", "\\$")}`).test(h)).length;
    return { p, hits };
  }).filter((x) => x.hits === words.length);
  return scored.map((x) => x.p);
}

const CHIPS = [SAMPLE_QUERIES[0], "skincare under $20", "kava drinks", "running shoes not black under $100", "hedphones for the train"];
const NO_ADD = new Set<string>();

export default function BeforeAfter() {
  const [query, setQuery] = useState(CHIPS[0]);
  const [split, setSplit] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const native = nativeSearch(query);
  const ours = search(query);

  const move = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setSplit(Math.min(94, Math.max(6, ((clientX - r.left) / r.width) * 100)));
  }, []);
  const onDown = (e: PointerEvent) => {
    dragging.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    move(e.clientX);
  };
  const onMove = (e: PointerEvent) => {
    if (dragging.current) move(e.clientX);
  };
  const onUp = () => {
    dragging.current = false;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") setSplit((s) => Math.max(6, s - 4));
    if (e.key === "ArrowRight") setSplit((s) => Math.min(94, s + 4));
    if (e.key === "Home") setSplit(6);
    if (e.key === "End") setSplit(94);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {CHIPS.map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={query === c} onClick={() => setQuery(c)}>
            {c}
          </button>
        ))}
      </div>
      <p className="mono mx-auto mt-5 w-fit max-w-full rounded-full border border-(--line) bg-(--surface) px-4 py-2 text-[14px] text-(--ink)">“{query}”</p>

      <div ref={box} className={`${styles.ba} panel mt-6 h-[640px] max-md:h-[560px]`} style={{ "--split": `${split}%` } as CSSProperties} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {/* Before: keyword search */}
        <div className={styles.baBefore}>
          <span className={`${styles.baLabel} left-4`}>
            <span className="pill pill-ink">Keyword search</span>
          </span>
          <NativeSide query={query} products={native} />
        </div>
        {/* After: Growsearch */}
        <div className={styles.baAfter}>
          <span className={`${styles.baLabel} right-4`}>
            <span className="pill pill-green">Growsearch</span>
          </span>
          <OurSide outcome={ours} />
        </div>

        <div className={styles.baDivider}>
          <button type="button" className={styles.baHandle} role="slider" aria-label="Compare keyword search with Growsearch" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(split)} aria-valuetext={`${Math.round(split)}% keyword search, ${100 - Math.round(split)}% Growsearch`} onKeyDown={onKey}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
      <p className="mt-4 text-center text-[13.5px] text-(--ink-3)">
        Drag the handle, or tap either side. The left side simulates keyword matching the way a default theme&apos;s search behaves: every word must appear in a product&apos;s title, type or colour; price is not read; “not” is just another word.
      </p>
    </div>
  );
}

function NativeSide({ query, products }: { query: string; products: Product[] }) {
  return (
    <div className="h-full overflow-hidden bg-white p-7 pt-14 max-md:p-4 max-md:pt-12" style={{ fontFamily: "Helvetica Neue, Arial, sans-serif" }}>
      <p className="text-[12px] tracking-[0.1em] text-[#777] uppercase">Search results</p>
      {products.length ? (
        <>
          <h3 className="mt-2 text-[22px] font-medium text-[#222]">
            {products.length} {products.length === 1 ? "result" : "results"} for “{query}”
          </h3>
          <div className="mt-6 grid grid-cols-3 gap-5 max-md:grid-cols-2 max-md:gap-3">
            {products.slice(0, 6).map((p) => (
              <div key={p.id}>
                <div className="relative aspect-square bg-[#f3f3f3]">
                  <Image src={productImage(p.id)} alt="" fill sizes="220px" className="object-contain p-[8%]" />
                </div>
                <p className="mt-2.5 text-[14px] text-[#222]">
                  {p.name} – {p.colour}
                </p>
                <p className="mt-0.5 text-[13px] text-[#666]">${p.price}.00</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-10 max-w-[420px]">
          <h3 className="text-[22px] font-medium text-[#222]">No results found for “{query}”</h3>
          <p className="mt-3 text-[15px] leading-[1.5] text-[#666]">Check the spelling or use a different word or phrase.</p>
        </div>
      )}
    </div>
  );
}

function OurSide({ outcome }: { outcome: ReturnType<typeof search> }) {
  return (
    <div className="h-full overflow-hidden bg-(--surface) p-7 pt-14 max-md:p-4 max-md:pt-12">
      <div className="flex items-start gap-3">
        <span className={styles.readLabel} style={{ paddingTop: 13 }}>
          Read as
        </span>
        {outcome.readings.length ? <XRay key={outcome.query} query={outcome.query} readings={outcome.readings} /> : <span className={styles.readIdle}>Plain keywords, taken as they are.</span>}
      </div>
      <div className={`${styles.bubble} mt-4 w-fit max-w-[560px]`}>
        <Star className={styles.bubbleStar} size={15} />
        <span>{outcome.message}</span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-4 max-md:grid-cols-2 max-md:gap-3">
        {outcome.products.slice(0, 6).map((p) => (
          <ProductCard key={p.id} product={p} added={NO_ADD.has(p.id)} onAdd={() => {}} />
        ))}
      </div>
    </div>
  );
}
