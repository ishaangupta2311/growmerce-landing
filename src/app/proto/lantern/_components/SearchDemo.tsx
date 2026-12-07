"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { productImage, type Product } from "@/components/proto/catalog";
import { locateReadings, search, type Reading } from "@/components/proto/search-engine";
import { useSearchLog } from "@/components/proto/search-log";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { ArrowIcon, CheckIcon, LensIcon, PlusIcon, SendIcon } from "./icons";
import { Label } from "./ui";
import { useViewportWidth } from "./useViewport";
import s from "./gs.module.css";

/**
 * The live demo in one wide glass panel: the bar types itself through the
 * sample queries until the visitor takes over; the lens parks over the word
 * being read and names what it read; results are the engine's.
 */

/* Scene B mirrors the query over the page's glass bar. Only a ready canvas
   hides the DOM glyphs; the native caret and selection stay interactive.
   Overflowing queries retain native text and horizontal input scrolling. */
const REAL_LENS = true;
const LanternLens = dynamic(() => import("@/components/proto/r2/lantern/LanternLens"), { ssr: false });

/* The bar's inner geometry: padding + icon + gap on the left, the go button on the right. */
const BAR_LEFT = 48;
const BAR_RIGHT = 62;

const READING_LABEL: Record<Reading["kind"], string> = {
  category: "product",
  material: "material",
  intent: "intent",
  colour: "colour",
  exclude: "not",
  price: "price",
  sort: "sort",
  gift: "occasion",
  fix: "fixed",
  unstocked: "not stocked",
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () => useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);

/** The reading under the last typed word, if any. */
function currentReading(input: string): Reading | undefined {
  const q = input.trim();
  if (q.length < 3) return undefined;
  const parts = locateReadings(q, search(q).readings);
  const last = parts[parts.length - 1];
  if (last?.reading) return last.reading;
  // The last word may be inside a longer phrase ("not white").
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].reading) return parts[i].text.trim() === "" ? undefined : parts[i].reading;
  return undefined;
}

export default function SearchDemo() {
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const mirror = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);
  const reduced = useReducedMotion();
  /* True once the first answer has appeared (derived during render). */
  const [settled, setSettled] = useState(false);
  const vw = useViewportWidth();
  const realLens = REAL_LENS && vw >= 900;

  /* Logging is ours, not the hook's: a fresh search is logged; a follow-up
     refines it and is not a new search (the pricing FAQ says so). Under
     reduced motion the demo shows one answer and holds there. */
  const { state, setInput, submit, followUp } = useDemoSearch({ paused: !visible || (reduced && settled), dwell: 4600, log: false });
  const { input, phase, outcome, autoplay } = state;
  if (outcome && !settled) setSettled(true);
  const [follow, setFollow] = useState("");
  const [lensX, setLensX] = useState(60);
  const [mirrorFits, setMirrorFits] = useState(true);
  const add = useSearchLog((st) => st.add);
  const track = useSearchLog((st) => st.track);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* The 2D lens sits over the last word: measure it with a hidden mirror.
     Left-aligned text on phones; centred under the canvas from 900px up. */
  useLayoutEffect(() => {
    const m = mirror.current;
    const b = bar.current;
    if (!m || !b) return;
    const text = input;
    const cut = text.trimEnd().lastIndexOf(" ");
    m.textContent = text.slice(0, cut + 1);
    const before = m.getBoundingClientRect().width;
    m.textContent = text;
    const all = m.getBoundingClientRect().width;
    const inputWidth = b.clientWidth - BAR_LEFT - BAR_RIGHT;
    setMirrorFits(all <= inputWidth);
    const start = realLens ? BAR_LEFT + Math.max(0, (inputWidth - all) / 2) : BAR_LEFT;
    const centre = text ? Math.min(b.clientWidth - 70, start + (before + all) / 2) : 60;
    setLensX(Math.round(centre));
  }, [input, realLens, vw]);

  const reading = input ? currentReading(input) : undefined;
  const products = outcome?.products.slice(0, vw < 640 ? 4 : 6) ?? [];
  const words = input.trim().split(/\s+/).filter(Boolean);
  const readingLabel = reading ? `${READING_LABEL[reading.kind]}${reading.kind !== "exclude" ? ` · ${reading.value.replace(/^→ /, "")}` : ""}` : undefined;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    const o = search(q);
    add({ query: q, results: o.products.length, zeroResult: o.zeroResult, recoveredTo: o.recovery?.offered, reply: o.message });
    submit();
  };
  const onFollow = (e: FormEvent) => {
    e.preventDefault();
    if (!follow.trim()) return;
    followUp(follow);
    setFollow("");
  };

  return (
    <div ref={panel} className={`ln-glass ${s.panel}`}>
      <div className="flex items-center justify-between gap-3">
        <Label dot>Growsearch · live demo</Label>
        <Label className="hidden sm:inline-flex">{autoplay ? "click to take over" : "yours"}</Label>
      </div>

      <form onSubmit={onSubmit} className={`${s.barRow} mt-3`} data-mirrored={mirrorFits}>
        <div ref={bar} className={`${s.bigBar} ${realLens ? s.lensBar : ""}`}>
          <LensIcon strokeWidth={2} />
          <input
            className={s.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={(e) => {
              // Taking over from the typewriter: keep its text selected so the first keystroke replaces it.
              if (autoplay) {
                setInput(input);
                e.currentTarget.select();
              }
            }}
            placeholder="Type like you'd ask a shop assistant…"
            aria-label="Search the demo store"
            autoComplete="off"
            spellCheck={false}
          />
          <span ref={mirror} className={s.mirror} aria-hidden />
          <button type="submit" className={s.goBig} aria-label="Search">
            <ArrowIcon strokeWidth={2.4} />
          </button>
        </div>
        {realLens ? (
          <div className={s.lensSlot} aria-hidden>
            <LanternLens query={mirrorFits ? input : ""} backdrop="none" textColor="#e8edff" fontSize={17}
              textAlign="center" activeWord={Math.max(0, words.length - 1)} reading={readingLabel} className={s.lensShell} />
          </div>
        ) : null}
        <div className={`${s.lens} ${input ? "" : s.off}`} style={{ "--lx": lensX } as React.CSSProperties} aria-hidden>
          <span className={`${s.lensLabel} ${reading ? s.on : ""}`}>
            {reading ? READING_LABEL[reading.kind] : ""}
            {reading && reading.kind !== "exclude" ? <b>{reading.value.replace(/^→ /, "")}</b> : null}
          </span>
        </div>
      </form>

      <div className={s.meta}>
        {phase === "ai" && outcome
          ? outcome.chips.map((c) => (
              <span key={c.label} className={`ln-chip ln-pop ${c.kind === "exclude" ? "is-x" : c.kind === "fix" || c.kind === "concept" ? "is-fix" : ""}`}>
                {c.label}
              </span>
            ))
          : null}
        {/* Announced only once the visitor is driving; the self-demo stays quiet. */}
        <span className={`${s.msg} ${phase === "ai" && outcome ? s.on : ""}`} aria-live={autoplay ? "off" : "polite"}>
          {outcome?.message}
        </span>
      </div>

      <div className={`${s.grid} ${phase === "typing" ? s.dim : ""}`}>
        {products.map((p, i) => (
          <Result key={`${outcome?.query}-${p.id}`} p={p} i={i} onAdd={() => track("cart", p)} />
        ))}
      </div>

      <form onSubmit={onFollow} className={s.follow}>
        <SendIcon />
        <input
          value={follow}
          onChange={(e) => setFollow(e.target.value)}
          placeholder={outcome ? "Follow up: “only under $30”, “in black”…" : "Search first, then follow up"}
          aria-label="Follow up on the results"
          disabled={!outcome}
        />
        <button type="submit" aria-label="Send follow-up" disabled={!outcome}>
          <ArrowIcon strokeWidth={2.2} />
        </button>
      </form>
    </div>
  );
}

/** A result tile. The only control is the add-to-cart button. */
export function Result({ p, i, onAdd }: { p: Product; i: number; onAdd?: () => void }) {
  const [added, setAdded] = useState(false);
  return (
    <div className={s.result} style={{ animationDelay: `${i * 50}ms` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={productImage(p.id)} alt="" loading="lazy" />
      <span className={s.rName}>
        {p.name}
        {p.colour !== "clear" ? `, ${p.colour}` : ""}
      </span>
      <span className={s.rRow}>
        <span className={s.rPrice}>${p.price}</span>
        <button
          type="button"
          className={`${s.add} ${added ? s.done : ""}`}
          aria-label={added ? `${p.name} added to cart` : `Add ${p.name} to cart`}
          onClick={() => {
            if (added) return;
            setAdded(true);
            onAdd?.();
          }}
        >
          {added ? <CheckIcon /> : <PlusIcon />}
        </button>
      </span>
    </div>
  );
}
