"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { PRODUCTS } from "@/components/proto/catalog";
import { looksLikeFollowUp, SAMPLE_FOLLOW_UPS, SAMPLE_QUERIES } from "@/components/proto/search-engine";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { ResultCard, useCart, productName } from "./ProductCard";
import { useReducedMotion, useWallCapable, useWallEvent } from "./wall-bridge";
import Ticker from "./Ticker";
import { href } from "./nav";

const HERO_FRONT = 3;

const ProductWall = dynamic(() => import("@/components/proto/instrument/wall/ProductWall"), { ssr: false });


export function ParseTags({ readings, tone = "dark" }: { readings: { label: string; value: string; kind: string }[]; tone?: "dark" | "paper" }) {
  if (!readings.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="What Growsearch understood">
      {readings.map((r, i) => {
        const bad = r.kind === "unstocked";
        const cls =
          tone === "paper"
            ? bad
              ? "bg-[#f6e1dc] text-(--paper-bad)"
              : "bg-[#f1ead0] text-[#6f5c06]"
            : bad
              ? "bg-[rgba(240,97,74,0.14)] text-(--bad)"
              : "bg-(--signal-tint) text-(--signal)";
        return (
          <li key={`${r.label}-${r.value}-${i}`} className={`mono pop rounded-[4px] px-2 py-1 text-[11.5px] leading-none ${cls}`} style={{ animationDelay: `${i * 70}ms` }}>
            <span className="opacity-70">{r.label}</span> {r.value}
          </li>
        );
      })}
    </ul>
  );
}

export default function Hero() {
  const { state, setInput, submit, followUp, takeOver } = useDemoSearch({ samples: SAMPLE_QUERIES.slice(0, 5) });
  const capable = useWallCapable();
  const reduced = useReducedMotion();
  const fullEvent = useWallEvent(state.outcome, state.thread);
  /* Three cards on the hero wall: the second row of a six-card front would
     sit behind the search bar. The rest are one click away in the bar. */
  const event = useMemo(
    () => (fullEvent.kind === "idle" ? fullEvent : { ...fullEvent, front: fullEvent.front.slice(0, HERO_FRONT) }),
    [fullEvent],
  );
  const { count, add, inCart: isInCart, ids: cartIds } = useCart();
  const [ready, setReady] = useState(false);
  // A stable mutable box the wall reads every frame; never part of render.
  const [progress] = useState(() => ({ current: 0 }));
  const sectionRef = useRef<HTMLElement>(null);
  const inputId = useId();

  // Scroll progress for the camera dolly, written straight to a ref.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        progress.current = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [progress]);

  const outcome = state.outcome;
  const showAi = state.phase === "ai" && outcome;
  const results = outcome?.products.slice(0, 6) ?? [];
  const inCartIds = useMemo(() => [...cartIds], [cartIds]);
  const onAdd = useCallback(
    (id: string) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (p && !isInCart(id)) add(p);
    },
    [add, isInCart],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = state.input.trim();
    if (!q) return;
    if (outcome && !state.autoplay && looksLikeFollowUp(q)) followUp(q);
    else submit(q);
  };

  return (
    <section ref={sectionRef} className="relative isolate overflow-hidden border-b border-(--hair)">
      {/* The wall, desktop only. The DOM below is the page; this is the stage behind it. */}
      {capable ? (
        <div className={`absolute inset-0 -z-10 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <ProductWall
            variant="hero"
            event={event}
            scrollProgress={progress}
            inCart={inCartIds}
            reducedMotion={reduced}
            onReady={() => setReady(true)}
            onAdd={onAdd}
          />
        </div>
      ) : null}
      <div aria-hidden className="dotgrid pointer-events-none absolute inset-0 -z-20 [mask-image:radial-gradient(120%_90%_at_80%_40%,black,transparent_75%)]" />
      {/* Scrim under the copy so the headline never sits on a busy shelf. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 -z-10 hidden w-[62%] xl:block bg-[linear-gradient(90deg,var(--stage)_0%,var(--stage)_46%,rgba(14,15,17,0.82)_66%,rgba(14,15,17,0)_100%)]"
      />

      <div className="pointer-events-none relative mx-auto grid max-w-[1320px] px-5 pt-14 pb-10 sm:px-10 lg:min-h-[max(calc(100svh-64px-38px),760px)] lg:grid-cols-2 lg:gap-12 xl:grid-cols-[minmax(0,620px)_1fr] xl:gap-0 lg:pt-16 lg:pb-12">
        {/* Copy */}
        <div className="pointer-events-auto max-w-[620px]">
          <p className="label rise text-(--signal)">Growsearch — AI search for Shopify</p>
          <h1 className="h1 rise mt-6" style={{ animationDelay: "70ms" }}>
            Search that understands shoppers, and shows you the receipts.
          </h1>
          <p className="rise mt-6 max-w-[48ch] text-[17px] leading-[1.6] text-(--text-2)" style={{ animationDelay: "160ms" }}>
            Shoppers type sentences. Growsearch reads the price, the colour, the “not white”, fixes the typo, and when you
            don&apos;t stock it, offers the nearest thing you do. Then it shows you which searches led to an add to cart.
          </p>
          <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
            <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="btn btn-signal">
              Install on Shopify
            </a>
            <Link href={href.try} className="btn btn-ghost">
              Try it on your store
            </Link>
          </div>
          <p className="label rise mt-6 text-[11px] leading-[1.7] tracking-[0.12em] text-(--muted)" style={{ animationDelay: "300ms" }}>
            On the Shopify App Store · 14-day trial · From $49/mo
          </p>
        </div>

        {/* The bar. Bottom-right on a desk, under the copy on a phone. */}
        <div className="pointer-events-auto mt-12 lg:col-start-2 lg:mt-0 lg:w-full lg:self-start lg:pt-16 xl:ml-auto xl:max-w-[680px] xl:self-end xl:pt-0">
          <div className="rise" style={{ animationDelay: "350ms" }}>
            <form
              onSubmit={onSubmit}
              role="search"
              className="flex h-[60px] items-center gap-3 rounded-[12px] border border-(--border) bg-(--surface)/95 pr-2 pl-4 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] backdrop-blur-sm transition-colors focus-within:border-(--signal)/50"
            >
              <svg viewBox="0 0 20 20" className="size-[18px] shrink-0 text-(--signal)" fill="currentColor" aria-hidden>
                <path d="M10 1.5c.4 3.9 2.3 6.1 6.5 6.5-4.2.4-6.1 2.6-6.5 6.5-.4-3.9-2.3-6.1-6.5-6.5 4.2-.4 6.1-2.6 6.5-6.5Z" />
              </svg>
              <label htmlFor={inputId} className="sr-only">
                Search the demo store
              </label>
              <div className="relative min-w-0 flex-1">
                <input
                  id={inputId}
                  value={state.input}
                  onChange={(e) => setInput(e.target.value)}
                  onFocus={(e) => {
                    // Taking over from the self-demo: select its text so the
                    // first keystroke replaces it instead of appending.
                    const el = e.currentTarget;
                    if (state.autoplay) requestAnimationFrame(() => el.select());
                    takeOver();
                  }}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={outcome ? "Refine it: only under $30, in black…" : "Search like a shopper would…"}
                  className="mono w-full bg-transparent text-[15px] text-(--text) outline-none placeholder:text-(--muted)"
                />
                {state.autoplay && state.phase === "typing" ? (
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 flex items-center">
                    <span className="mono invisible text-[15px] whitespace-pre">{state.input}</span>
                    <span className="caret" />
                  </span>
                ) : null}
              </div>
              <span className="mono hidden text-[11px] text-(--muted) sm:inline" aria-live="polite">
                {count ? `CART · ${count}` : ""}
              </span>
              <button type="submit" className="btn btn-signal h-11 px-4">
                Search
                <span aria-hidden>→</span>
              </button>
            </form>

            <div className="mt-2 min-h-[64px] rounded-[12px] bg-(--stage)/80 p-3 backdrop-blur-md lg:border lg:border-(--hair)">
              {showAi ? (
                <div className="fade">
                  <ParseTags readings={outcome.readings} />
                  <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[14px] text-(--text-2)" aria-live="polite">
                    <span className="label text-[10.5px] text-(--muted)">Assistant</span>
                    <span>{outcome.message}</span>
                    {capable && outcome.products.length > HERO_FRONT ? (
                      <span className="mono text-[11.5px] text-(--muted)">top {HERO_FRONT} on the wall</span>
                    ) : null}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {SAMPLE_FOLLOW_UPS.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => followUp(f)}
                        className="mono rounded-[6px] border border-(--border) bg-(--stage)/70 px-2.5 py-1.5 text-[12px] text-(--text-2) transition-colors hover:border-(--signal)/50 hover:text-(--text)"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              ) : state.phase === "native" && outcome ? (
                <p className="mono text-[12px] text-(--muted)">
                  {outcome.products.length} native results in {outcome.timings.nativeMs}ms · AI ranking…
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="label mr-1 text-[10.5px] text-(--muted)">Try</span>
                  {SAMPLE_QUERIES.slice(0, 4).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => submit(q)}
                      className="mono rounded-[6px] border border-(--border) bg-(--stage)/70 px-2.5 py-1.5 text-[12px] text-(--text-2) transition-colors hover:border-(--signal)/50 hover:text-(--text)"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Without the wall, the same answer as cards. */}
          {!capable ? (
            <div className="mt-6">
              {results.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" key={outcome?.query + String(state.thread.length)}>
                  {results.map((p, i) => (
                    <ResultCard key={p.id} p={p} index={i} dim={state.phase !== "ai"} />
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <ul className="sr-only" aria-live="polite">
              {results.map((p) => (
                <li key={p.id}>
                  {productName(p)}, ${p.price}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Ticker />
    </section>
  );
}
