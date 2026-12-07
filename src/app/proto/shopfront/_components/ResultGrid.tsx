"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Product } from "@/components/proto/catalog";
import ProductCard from "./ProductCard";
import { SPRING_CARD, reducedMotion } from "./motion";
import styles from "../shopfront.module.css";

type Display = { list: Product[]; leaving: Set<string>; source: string };

/* The grid reacts to which products are shown and in what order, never to
   the identity of the array: callers build a fresh one every render. */
const signature = (list: Product[]) => list.map((p) => p.id).join("|");

/**
 * The 3×2 grid, with FLIP: when the same products re-rank (native order to
 * AI order, or a follow-up narrows the set) the cards move rather than
 * re-render. Cards that drop out fade in place for a beat; new ones rise in
 * by rank.
 */
export default function ResultGrid({
  products,
  added,
  onAdd,
  onOpen,
  dim,
  stagger = true,
  enter = "rise",
}: {
  products: Product[];
  added: Set<string>;
  onAdd: (p: Product) => void;
  onOpen?: (p: Product) => void;
  dim?: boolean;
  stagger?: boolean;
  enter?: "rise" | "slide";
}) {
  const ref = useRef<HTMLDivElement>(null);
  /* Last known page-space rect of every card, for FLIP and for ghosts. */
  const rects = useRef(new Map<string, { left: number; top: number; width: number; height: number }>());
  const sweep = useRef<number | null>(null);
  const sig = signature(products);
  const [display, setDisplay] = useState<Display>({ list: products, leaving: new Set(), source: sig });

  /* Derived state: when the products change, keep the ones that left on
     screen (absolutely positioned at their old spot) for one short fade.
     An emptied grid (the dead-end moment) drops them at once. */
  if (display.source !== sig) {
    const ids = new Set(products.map((p) => p.id));
    const leaving = reducedMotion() || products.length === 0 ? [] : display.list.filter((p) => !ids.has(p.id) && !display.leaving.has(p.id));
    setDisplay({ list: [...products, ...leaving], leaving: new Set(leaving.map((p) => p.id)), source: sig });
  }

  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const cb = c.getBoundingClientRect();
    const page = (b: DOMRect) => ({ left: b.left + window.scrollX, top: b.top + window.scrollY, width: b.width, height: b.height });
    const now = new Map<string, { left: number; top: number; width: number; height: number }>();
    const cards = Array.from(c.querySelectorAll<HTMLElement>("[data-id]"));
    for (const el of cards) {
      const id = el.dataset.id!;
      if (el.dataset.leaving) {
        // Pin the ghost where the card was, relative to where the grid is now.
        const r = rects.current.get(id);
        if (r && !el.style.position) {
          el.style.position = "absolute";
          el.style.left = `${r.left - (cb.left + window.scrollX)}px`;
          el.style.top = `${r.top - (cb.top + window.scrollY)}px`;
          el.style.width = `${r.width}px`;
          el.style.height = `${r.height}px`;
          el.style.pointerEvents = "none";
        } else if (!r) {
          el.style.display = "none";
        }
        continue;
      }
      if (el.offsetParent === null) continue; // hidden by a breakpoint rule
      // Measure the card where it will rest, not mid-flight: a running FLIP
      // still offsets it, and measuring through that compounds every move.
      el.getAnimations?.().forEach((a) => a.cancel());
      const r = page(el.getBoundingClientRect());
      const prev = rects.current.get(id);
      if (prev && !reducedMotion() && typeof el.animate === "function") {
        const dx = prev.left - r.left;
        const dy = prev.top - r.top;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
            duration: SPRING_CARD.duration,
            easing: SPRING_CARD.easing,
          });
        }
      }
      now.set(id, r);
    }
    rects.current = now;
    /* One sweep per batch of ghosts; re-renders in between must not reset it. */
    if (display.leaving.size && sweep.current === null) {
      sweep.current = window.setTimeout(() => {
        sweep.current = null;
        setDisplay((d) => ({ ...d, list: d.list.filter((p) => !d.leaving.has(p.id)), leaving: new Set() }));
      }, 260);
    }
    // Only when the cards on screen change, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature(display.list), display.leaving]);

  useEffect(() => {
    return () => {
      if (sweep.current !== null) window.clearTimeout(sweep.current);
    };
  }, []);

  return (
    <div ref={ref} className={`${styles.grid} relative`}>
      {display.list.map((p, i) => (
        <ProductCard
          key={p.id}
          product={p}
          added={added.has(p.id)}
          onAdd={onAdd}
          onOpen={onOpen}
          delay={stagger ? Math.min(i, 8) * 40 : 0}
          leaving={display.leaving.has(p.id)}
          dim={dim}
          enter={enter}
        />
      ))}
    </div>
  );
}
