"use client";

import Image from "next/image";
import { useMemo, useRef, type CSSProperties, type FocusEvent, type FormEvent, type MouseEvent } from "react";
import { PRODUCTS, productImage, type Product } from "@/components/proto/catalog";
import { refine, search, type SearchOutcome } from "@/components/proto/search-engine";
import type { Phase } from "@/components/proto/useDemoSearch";
import { Spark } from "../icons";
import styles from "../../phone.module.css";

/**
 * The storefront, "Northfield General", with Growsearch in its search bar,
 * drawn at the phone's native 390×844. Every phone in Daylight shows this
 * same component, so the screens never disagree with the engine.
 *
 * The chrome is drawn, not written: the status bar, the cart and the Add
 * pills are glyphs (with accessible names), so the phones spend no words.
 */

export const STORE_NAME = "Northfield General";

const POPULAR: Product[] = [...PRODUCTS.filter((p) => p.bestseller), PRODUCTS.find((p) => p.id === "mug-sage")!].slice(0, 6);

type Props = {
  input: string;
  phase: Phase;
  outcome: SearchOutcome | null;
  /** A real input the visitor can type into. */
  interactive?: boolean;
  onInput?: (v: string) => void;
  onSubmit?: () => void;
  onFocus?: () => void;
  /** While the demo is typing for itself, focusing selects its sample so typing replaces it. */
  selectOnFocus?: boolean;
  onAdd?: (p: Product) => void;
  cart?: number;
  added?: ReadonlySet<string>;
  /** Tiles to draw; the screen clips what does not fit anyway. */
  max?: number;
  inputRef?: React.Ref<HTMLInputElement>;
  className?: string;
  style?: CSSProperties;
};

function Cart({ count }: { count: number }) {
  return (
    <span className={styles.cart} aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden>
        <path d="M3 5.5h10l-.8 8H3.8l-.8-8Z" />
        <path d="M5.5 5.5V4.6a2.5 2.5 0 0 1 5 0v.9" />
      </svg>
      {count > 0 ? <b aria-hidden>{count}</b> : null}
    </span>
  );
}

export default function StoreScreen({ input, phase, outcome, interactive, onInput, onSubmit, onFocus, selectOnFocus, onAdd, cart = 0, added, max = 6, inputRef, className = "", style }: Props) {
  const products = (outcome?.products.length ? outcome.products : POPULAR).slice(0, max);
  const ai = phase === "ai" && outcome;
  const typing = phase === "typing";
  /* A click's mouseup would collapse the selection made on focus; swallow that one. */
  const keepSelection = useRef(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.();
  };
  const focus = (e: FocusEvent<HTMLInputElement>) => {
    if (selectOnFocus && e.currentTarget.value) {
      const el = e.currentTarget;
      keepSelection.current = true;
      requestAnimationFrame(() => el.select());
    }
    onFocus?.();
  };
  const mouseUp = (e: MouseEvent<HTMLInputElement>) => {
    if (!keepSelection.current) return;
    keepSelection.current = false;
    e.preventDefault();
  };

  return (
    <div className={`${styles.screen} ${className}`} style={style} aria-label={`${STORE_NAME}, search`}>
      <div className={styles.sbar} aria-hidden>
        <span className={styles.sig} />
        <span className={styles.batt} />
      </div>
      <div className={styles.shop}>
        <span>{STORE_NAME}</span>
        <Cart count={cart} />
      </div>

      <form className={styles.search} onSubmit={submit}>
        <Spark className={styles.sp} />
        {interactive ? (
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => onInput?.(e.target.value)}
            onFocus={focus}
            onMouseUp={mouseUp}
            placeholder="Search anything"
            aria-label="Search the store"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
          />
        ) : (
          <span className={styles.query}>{input || <span style={{ color: "#9a9aa6", fontWeight: 400 }}>Search anything</span>}</span>
        )}
        {typing ? <span className={styles.caret} aria-hidden /> : null}
      </form>

      <div className={styles.read} aria-live="polite">
        {ai
          ? outcome.chips.map((c, i) => (
              <span key={`${c.kind}-${c.label}`} className={`${styles.ch} ${c.kind === "topic" || c.kind === "exclude" || c.kind === "price" ? styles.on : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
                {c.label}
              </span>
            ))
          : null}
        {ai ? (
          <span className={styles.ch} style={{ animationDelay: `${outcome.chips.length * 60}ms` }}>
            {outcome.products.length} {outcome.products.length === 1 ? "match" : "matches"}
          </span>
        ) : null}
      </div>

      {ai ? (
        outcome.recovery ? (
          <div className={styles.recover}>
            <b>Assistant</b> · {outcome.message}
          </div>
        ) : (
          <div className={styles.assist}>
            <b>Assistant</b> · {outcome.message}
          </div>
        )
      ) : (
        <div className={styles.assist} />
      )}

      <div className={`${styles.grid} ${typing ? styles.dim : ""}`}>
        {products.map((p, i) => (
          <div key={`${outcome?.query ?? "popular"}-${p.id}`} className={styles.p} style={{ "--i": `${i * 50}ms` } as CSSProperties}>
            <div className={styles.img}>
              <Image src={productImage(p.id)} alt="" width={200} height={180} sizes="140px" draggable={false} />
            </div>
            <div className={styles.n}>{p.name}</div>
            <div className={styles.pr}>
              ${p.price}
              {interactive ? (
                <button
                  type="button"
                  className={`${styles.add} ${styles.addGlyph} ${added?.has(p.id) ? styles.done : ""}`}
                  aria-label={added?.has(p.id) ? `${p.name} added to cart` : `Add ${p.name} to cart`}
                  aria-pressed={added?.has(p.id) || false}
                  onClick={() => onAdd?.(p)}
                />
              ) : (
                <span className={`${styles.add} ${styles.addGlyph}`} aria-hidden />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The same screen, frozen on one query (and an optional follow-up). */
export function StaticStoreScreen({ query, followUp, max = 4, className, style }: { query: string; followUp?: string; max?: number; className?: string; style?: CSSProperties }) {
  const outcome = useMemo(() => {
    const first = search(query);
    return followUp ? refine(first, followUp) : first;
  }, [query, followUp]);
  return <StoreScreen input={followUp ?? query} phase="ai" outcome={outcome} max={max} className={className} style={style} />;
}
