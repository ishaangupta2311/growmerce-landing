"use client";

import Link from "next/link";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { CATEGORY_LABEL, PRODUCTS, type Product } from "@/components/proto/catalog";
import { SAMPLE_QUERIES, search, type SearchOutcome } from "@/components/proto/search-engine";
import { useSearchLog } from "@/components/proto/search-log";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import ResultGrid from "./ResultGrid";
import XRay from "./XRay";
import { ArrowRight, Leaf, SearchGlyph, Star } from "./icons";
import { bump, reducedMotion, scrollToEl, useInView, useMounted, useTimers } from "./motion";
import styles from "../shopfront.module.css";

/**
 * The fictional store, "Northfield General", with Growsearch installed. The
 * panel is the hero and the evidence: the visitor types, the engine answers,
 * and every search they run lands in the merchant dashboard further down.
 *
 *   full     store strip + bar + chips + assistant + grid + store footer
 *   compact  bar + chips + assistant + grid, fixed height (scrollytelling)
 *   mini     bar + grid only (the speed story)
 *
 * Scripted panels drive it through the ref: `play([...])` types a query,
 * waits, asks a follow-up, adds to cart. Scripted searches are never logged
 * as the visitor's; the visitor's own are.
 */

export type StorefrontMode = "full" | "compact" | "mini";

export type Step =
  | { kind: "run"; q: string }
  | { kind: "follow"; t: string }
  | { kind: "add"; id: string }
  | { kind: "wait"; ms: number };

export type StorefrontHandle = {
  play: (steps: Step[]) => Promise<boolean>;
  cancel: () => void;
  run: (q: string) => void;
};

type Props = {
  mode?: StorefrontMode;
  autoplay?: boolean;
  samples?: string[];
  /** Log the visitor's own searches (default true). Scripted runs never log. */
  log?: boolean;
  aiDelay?: number;
  chips?: string[];
  className?: string;
  id?: string;
  /** Where "Logged for the merchant →" goes: an element id on this page, or a URL. */
  merchant?: { id: string } | { href: string };
  /** The visitor took over (focused, typed, clicked). */
  onVisitorAction?: () => void;
  onPhase?: (phase: "idle" | "typing" | "native" | "ai", outcome: SearchOutcome | null) => void;
  nativeOrder?: boolean;
  style?: CSSProperties;
};

const ORDER = new Map(PRODUCTS.map((p, i) => [p.id, i]));
const POPULAR = [...PRODUCTS.filter((p) => p.bestseller), PRODUCTS.find((p) => p.id === "mug-sage")!].slice(0, 6);
const TAGLINE: Record<string, string> = {
  shirts: "Breathable. Lightweight.",
  outerwear: "Rain or shine.",
  knitwear: "Warm without the bulk.",
  coffee: "Morning essentials.",
  skincare: "Simple, daily, honest.",
  drinks: "Calm in a can.",
  footwear: "Built for the everyday.",
  audio: "Sound for the commute.",
  home: "Small comforts.",
  bags: "Carry it well.",
  accessories: "The finishing touch.",
};

const Storefront = forwardRef<StorefrontHandle, Props>(function Storefront(
  {
    mode = "full",
    autoplay = true,
    samples,
    log = true,
    aiDelay = 600,
    chips = SAMPLE_QUERIES.slice(0, 5),
    className = "",
    id,
    merchant = { id: "merchant" },
    onVisitorAction,
    onPhase,
    nativeOrder = true,
    style,
  },
  ref,
) {
  /* The self-demo waits while the panel is off screen: each sample changes
     the panel's height, and a panel nobody can see must not shift the page
     the visitor is reading. */
  const rootRef = useRef<HTMLDivElement>(null);
  const onScreen = useInView(rootRef, 0, false);
  const { state, setInput, submit, followUp, takeOver } = useDemoSearch({
    autoplay,
    samples,
    log: false,
    aiDelay,
    typeSpeed: 38,
    dwell: 4600,
    paused: !onScreen,
  });
  const { later, clear } = useTimers();
  const mounted = useMounted();
  const addLog = useSearchLog((s) => s.add);
  const track = useSearchLog((s) => s.track);
  const globalCart = useSearchLog((s) => s.cart.length);

  const [follow, setFollow] = useState("");
  const [added, setAdded] = useState<Set<string>>(() => new Set());
  const [scriptedAdds, setScriptedAdds] = useState(0);
  const [showAllFor, setShowAllFor] = useState<SearchOutcome | null>(null);
  /* Whether the answer on screen is the visitor's own doing. Scripted and
     autoplayed answers are not, so clicks on them are not stitched into the
     visitor's journeys. */
  const [owns, setOwns] = useState(false);
  const [scripting, setScripting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const followRef = useRef<HTMLInputElement>(null);
  const cartRef = useRef<HTMLSpanElement>(null);
  const cartRef2 = useRef<HTMLSpanElement>(null);
  const token = useRef(0);

  const { outcome, phase } = state;
  const cartCount = (mounted ? globalCart : 0) + scriptedAdds;

  useEffect(() => {
    onPhase?.(phase, outcome);
  }, [phase, outcome, onPhase]);

  /* ---------------------------------------------------------------- */
  /* Visitor actions                                                   */
  /* ---------------------------------------------------------------- */

  const visitor = useCallback(() => {
    token.current++;
    clear();
    setScripting(false);
    takeOver();
    onVisitorAction?.();
  }, [clear, takeOver, onVisitorAction]);

  /* The visitor's own new searches are logged for the merchant panel. A
     follow-up is part of the same session (that is also how the plans count
     a search), so it is not logged as a row of its own. */
  const logOwn = useCallback(
    (o: SearchOutcome) => {
      if (!log) return;
      addLog({ query: o.query.trim(), results: o.products.length, zeroResult: o.zeroResult, recoveredTo: o.recovery?.offered, reply: o.message });
    },
    [addLog, log],
  );

  const runOwn = (q: string) => {
    const query = q.trim();
    if (!query) return;
    visitor();
    setOwns(true);
    setShowAllFor(null);
    logOwn(search(query));
    submit(query);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runOwn(state.input);
  };

  const onFollow = (e: FormEvent) => {
    e.preventDefault();
    const t = follow.trim();
    if (!t) return;
    visitor();
    setOwns(true);
    setFollow("");
    if (!state.outcome) logOwn(search(t));
    followUp(t);
  };

  const bumpCart = () => {
    bump(cartRef.current);
    bump(cartRef2.current);
  };

  const onAdd = (p: Product) => {
    visitor();
    setAdded((s) => new Set(s).add(p.id));
    track("cart", p, owns ? undefined : "not-the-visitors");
    bumpCart();
  };

  const onOpen = (p: Product) => {
    visitor();
    track("click", p, owns ? undefined : "not-the-visitors");
  };

  /* ---------------------------------------------------------------- */
  /* Scripted control                                                  */
  /* ---------------------------------------------------------------- */

  const sleep = useCallback((ms: number) => new Promise<void>((r) => later(r, ms)), [later]);

  useImperativeHandle(
    ref,
    () => ({
      cancel: () => {
        token.current++;
        clear();
        setScripting(false);
        setFollow("");
      },
      run: (q: string) => {
        token.current++;
        clear();
        setOwns(false);
        setShowAllFor(null);
        setInput(q);
        submit(q);
      },
      play: async (steps) => {
        const my = ++token.current;
        clear();
        const alive = () => token.current === my;
        setScripting(true);
        setOwns(false);
        setFollow("");
        const type = async (q: string, into: "bar" | "follow") => {
          const fast = reducedMotion();
          if (fast) {
            if (into === "bar") setInput(q);
            else setFollow(q);
            return;
          }
          for (let i = 1; i <= q.length; i++) {
            if (!alive()) return;
            if (into === "bar") setInput(q.slice(0, i));
            else setFollow(q.slice(0, i));
            await sleep(38 + Math.random() * 14);
          }
        };
        for (const step of steps) {
          if (!alive()) return false;
          if (step.kind === "wait") await sleep(step.ms);
          else if (step.kind === "run") {
            setShowAllFor(null);
            await type(step.q, "bar");
            if (!alive()) return false;
            await sleep(260);
            if (!alive()) return false;
            submit(step.q);
          } else if (step.kind === "follow") {
            await type(step.t, "follow");
            if (!alive()) return false;
            await sleep(320);
            if (!alive()) return false;
            setFollow("");
            followUp(step.t);
          } else if (step.kind === "add") {
            setAdded((s) => new Set(s).add(step.id));
            setScriptedAdds((n) => n + 1);
            bumpCart();
          }
        }
        if (alive()) setScripting(false);
        return alive();
      },
    }),
    [clear, setInput, submit, followUp, sleep],
  );

  /* ---------------------------------------------------------------- */
  /* What to show                                                      */
  /* ---------------------------------------------------------------- */

  const hasOutcome = !!outcome && (phase === "native" || phase === "ai");
  const zero = hasOutcome && outcome!.zeroResult;
  const recoveredVisible = zero && phase === "ai";
  const showAll = !!outcome && showAllFor === outcome;
  const limit = mode === "mini" ? 6 : 6;

  let products: Product[] = POPULAR;
  if (hasOutcome) {
    products = outcome!.products;
    if (nativeOrder && phase === "native" && !zero) products = [...products].sort((a, b) => (ORDER.get(a.id) ?? 0) - (ORDER.get(b.id) ?? 0));
  }
  const total = products.length;
  const shown = showAll ? products : products.slice(0, limit);
  const gridProducts = zero && !recoveredVisible ? [] : shown;

  const head = headingFor(hasOutcome ? outcome! : null, zero, recoveredVisible);
  const typing = phase === "typing" || scripting;
  const isAutoplay = state.autoplay && !scripting;

  // Only the visitor's own searches are logged, so only they get the chip.
  const merchantChip = recoveredVisible && owns ? (
    "id" in merchant ? (
      <button type="button" className={`${styles.logged} mt-3`} onClick={() => scrollToEl(merchant.id)}>
        Logged for the merchant <ArrowRight size={12} />
      </button>
    ) : (
      <Link href={merchant.href} className={`${styles.logged} mt-3`}>
        Logged for the merchant <ArrowRight size={12} />
      </Link>
    )
  ) : null;

  return (
    <div ref={rootRef} id={id} className={`panel ${styles.store} ${className}`} data-mode={mode} style={style}>
      {mode === "full" ? (
        <div className={styles.strip}>
          <span className={styles.wordmark}>
            <Leaf className="text-(--sage)" size={16} />
            Northfield General
          </span>
          <nav className={styles.stripNav} aria-hidden>
            <span>Shop</span>
            <span>Drinks</span>
            <span>Home</span>
            <span>Gifts</span>
          </nav>
          <span className="ml-auto text-[13.5px] font-medium text-(--ink)">
            Cart · <span ref={cartRef} className="mono inline-block">{cartCount}</span>
          </span>
        </div>
      ) : null}

      <div className={mode === "full" ? "px-7 pt-7 max-md:px-4 max-md:pt-4" : "px-5 pt-5 max-md:px-4 max-md:pt-4"}>
        <form className={styles.bar} data-typing={typing} onSubmit={onSubmit} role="search">
          <Star className="shrink-0 text-(--sage)" size={18} />
          <input
            ref={inputRef}
            type="text"
            value={state.input}
            onChange={(e) => {
              visitor();
              setInput(e.target.value);
            }}
            onFocus={() => {
              if (isAutoplay) visitor();
            }}
            placeholder={state.autoplay ? "Search the store…" : "Ask for anything…"}
            aria-label="Search Northfield General"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className={styles.barBtn} aria-label="Search">
            <SearchGlyph />
          </button>
        </form>

        {mode !== "mini" ? (
          <div className={styles.readRow}>
            <span className={styles.readLabel}>Read as</span>
            {hasOutcome && phase === "ai" && outcome!.readings.length ? (
              <XRay key={outcome!.query + phase} query={outcome!.query} readings={outcome!.readings} />
            ) : hasOutcome && phase === "ai" ? (
              <span className={styles.readIdle}>Nothing to narrow by in that one. Try adding a price, a colour, or a “not”.</span>
            ) : (
              <span className={styles.readIdle}>{phase === "native" ? "Reading the sentence…" : "The bar reads the whole sentence: price, colour, material, and what to leave out."}</span>
            )}
          </div>
        ) : null}

        {mode !== "mini" ? (
          <div className={`${styles.chips} mt-3.5`}>
            <span className="mr-1 shrink-0 self-center text-[12.5px] text-(--ink-3)">Try:</span>
            {chips.map((c) => (
              <button key={c} type="button" className="chip shrink-0" aria-pressed={hasOutcome && outcome!.query === c} onClick={() => runOwn(c)}>
                {c}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className={`${styles.body} ${mode === "full" ? "min-h-[430px] px-7 pt-5 pb-6 max-md:px-4 max-md:pt-4 max-md:pb-4" : mode === "mini" ? "px-5 pt-4 pb-5 max-md:px-4" : "min-h-0 px-5 pt-4 pb-5 max-md:px-4 max-md:pt-4 max-md:pb-4"}`}>
        {mode !== "mini" ? (
          <aside className={styles.assist}>
            <p className="eyebrow text-(--ink-3)">Assistant</p>

            {state.thread.length > 1 ? (
              <p className="mono mt-3 text-[12px] leading-[1.5] text-(--ink-3)">
                {state.thread.map((t, i) => (
                  <span key={i}>
                    {i > 0 ? " → " : ""}
                    {t.query}
                  </span>
                ))}
              </p>
            ) : null}

            <div className={`${styles.bubble} mt-3.5`}>
              <Star className={styles.bubbleStar} size={15} />
              <span>
                {!hasOutcome ? (
                  "Ask for what you want, the way you'd say it."
                ) : phase === "native" ? (
                  <span className="text-(--ink-3)">Reading the sentence…</span>
                ) : (
                  <Words key={outcome!.query + outcome!.message} text={outcome!.message} />
                )}
              </span>
            </div>

            <p className={`${styles.showing} mt-3.5 flex items-center gap-2.5 text-[15px] text-(--ink)`}>
              <Star className="text-(--ink-2)" size={14} />
              {!hasOutcome ? (
                <span className="text-(--ink-2)">Try one of the questions above.</span>
              ) : zero && !recoveredVisible ? (
                <span className="text-(--ink-2)">Finding the nearest shelf…</span>
              ) : (
                <Counter key={outcome!.query + total} n={total} />
              )}
            </p>
            {merchantChip}
          </aside>
        ) : null}

        <div className={styles.results}>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="text-[17px] font-semibold text-(--ink)">{head.title}</h3>
            <p className="text-[13.5px] text-(--ink-3)">{head.tagline}</p>
          </div>

          {zero ? (
            <div className={styles.empty}>
              <h4>{head.deadEnd}</h4>
              {recoveredVisible ? <p className="fade">{head.recover}</p> : null}
            </div>
          ) : null}

          <div className={`mt-4 ${zero ? "mt-2" : ""}`}>
            <ResultGrid products={gridProducts} added={added} onAdd={onAdd} onOpen={onOpen} dim={!hasOutcome} enter={zero ? "slide" : "rise"} />
          </div>
        </div>

        {mode !== "mini" ? (
          <form className={styles.followup} onSubmit={onFollow}>
            <input
              ref={followRef}
              value={follow}
              onChange={(e) => {
                visitor();
                setFollow(e.target.value);
              }}
              onFocus={() => {
                if (isAutoplay) visitor();
              }}
              placeholder={hasOutcome ? "Follow up… e.g. under $30" : "Ask a follow-up…"}
              aria-label="Ask a follow-up"
              autoComplete="off"
            />
            <button type="submit">Ask</button>
          </form>
        ) : null}
      </div>

      {mode === "full" ? (
        <div className={styles.storeFoot}>
          {hasOutcome && total > limit && !showAll ? (
            <button type="button" className="quiet-link cursor-pointer" onClick={() => setShowAllFor(outcome)}>
              See all {total} results →
            </button>
          ) : (
            <span className="text-(--ink-3)">{hasOutcome ? (total === 1 ? "1 result" : `All ${total} results shown`) : "See all results →"}</span>
          )}
          <span>
            <b>Cart</b> · <span ref={cartRef2} className="mono inline-block">{cartCount}</span> {cartCount === 1 ? "item" : "items"}
          </span>
        </div>
      ) : null}
    </div>
  );
});

export default Storefront;

/* ------------------------------------------------------------------ */

function headingFor(o: SearchOutcome | null, zero: boolean, recovered: boolean) {
  if (!o) return { title: "Popular right now", tagline: "Picked by shoppers this week.", deadEnd: "", recover: "" };
  if (zero) {
    const asked = o.recovery?.asked ?? o.query;
    const offered = o.recovery?.offered ?? "";
    const bestsellers = offered === "bestsellers";
    const prices = offered === "closest prices";
    return {
      title: recovered ? (bestsellers ? "Bestsellers" : prices ? "Closest prices" : "Closest shelf") : "No exact match",
      tagline: recovered ? (bestsellers ? "While it's not in stock." : prices ? "Nearest to what you asked." : "The nearest thing we do have.") : "Showing the nearest shelf instead.",
      deadEnd: bestsellers ? `We don't have “${asked}” yet.` : prices ? `Nothing matches those limits exactly.` : `We don't stock ${asked}.`,
      recover: bestsellers ? "It's logged for the merchant. Meanwhile, the bestsellers:" : prices ? "The closest we do have, cheapest first:" : `The closest thing we do have: ${offered}.`,
    };
  }
  const cats = new Set(o.products.map((p) => p.category));
  if (cats.size === 1) {
    const c = o.products[0].category;
    return { title: CATEGORY_LABEL[c], tagline: TAGLINE[c] ?? "", deadEnd: "", recover: "" };
  }
  return { title: "Results", tagline: "Matched to what you asked.", deadEnd: "", recover: "" };
}

/** The assistant speaks word by word, 24ms a word. */
function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className="word" style={{ "--delay": `${i * 24}ms` } as CSSProperties}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/** "Showing n products." counts up over 300ms. */
function Counter({ n }: { n: number }) {
  const [c, setC] = useState(reducedMotion() ? n : 0);
  useEffect(() => {
    if (reducedMotion() || n === 0) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 300);
      setC(Math.max(1, Math.round(t * n)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return (
    <span>
      Showing <span className="mono">{c}</span> {c === 1 ? "product" : "products"}.
    </span>
  );
}
