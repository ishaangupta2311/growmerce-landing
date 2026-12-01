"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import type { WallEvent } from "@/components/proto/instrument/wall/types";
import { ResultCard, useCart } from "./ProductCard";
import Reveal from "./Reveal";
import { useReducedMotion, useWallCapable } from "./wall-bridge";

const ProductWall = dynamic(() => import("@/components/proto/instrument/wall/ProductWall"), { ssr: false });

const KAVA = search("kava drinks");
const FRONT = KAVA.products.slice(0, 3).map((p) => p.id);
const TYPO = search("linnen shrit");

const STEPS = [
  { k: "Search", v: "“kava drinks”" },
  { k: "Exact matches", v: "0" },
  { k: "Nearest shelf", v: KAVA.recovery?.offered ?? "calming botanical drinks" },
  { k: "Logged for merchant", v: "✓" },
];

export default function DeadEnd() {
  const capable = useWallCapable();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [event, setEvent] = useState<WallEvent>({ seq: 0, kind: "idle" });
  const [step, setStep] = useState(-1);
  const timers = useRef<number[]>([]);
  const { add, inCart, ids: cartIds } = useCart();
  const inCartIds = useMemo(() => [...cartIds], [cartIds]);
  const onAdd = useCallback(
    (id: string) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (p && !inCart(id)) add(p);
    },
    [add, inCart],
  );

  const play = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStep(0);
    setEvent((e) => ({ seq: e.seq + 1, kind: "idle" }));
    // Read live: the first play is scheduled from the mount effect, before
    // the reduced-motion hook has reported.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, still ? 0 : ms));
    at(500, () => setStep(1));
    at(900, () => setEvent((e) => ({ seq: e.seq + 1, kind: "recover", asked: "kava", front: FRONT })));
    at(1500, () => setStep(2));
    at(2300, () => setStep(3));
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <section id="dead-end" className="border-b border-(--hair)">
      <div ref={ref} className="mx-auto grid max-w-[1320px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] lg:items-center lg:gap-16 lg:py-28">
        <Reveal>
          <p className="label text-(--signal)">Never a dead end</p>
          <h2 className="h2 mt-4">When you don&apos;t stock it, it finds the next shelf.</h2>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.6] text-(--text-2)">
            Typos corrected, intent kept, the nearest real products offered. And the miss goes on your list, because a
            search for something you don&apos;t sell is a shopper telling you what to stock.
          </p>
          <ol className="mono mt-8 grid gap-0 border-y border-(--hair) text-[13px]">
            {STEPS.map((s, i) => (
              <li
                key={s.k}
                className={`flex items-center justify-between gap-4 border-b border-(--hair) py-3 transition-opacity duration-300 last:border-b-0 ${step >= i ? "opacity-100" : "opacity-25"}`}
              >
                <span className="tracking-[0.12em] text-(--muted) uppercase">{s.k}</span>
                <span className={i === 1 ? "text-(--bad)" : i === 3 ? "text-(--good)" : "text-(--text)"}>{s.v}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" onClick={play} className="mono text-[12.5px] tracking-[0.12em] text-(--text-2) uppercase hover:text-(--signal)">
              ↻ Replay
            </button>
            <span className="mono text-[12.5px] text-(--muted)">
              also: “linnen shrit” <span className="text-(--signal)">→ FIXED linen shirt</span> → {TYPO.products.length} results
            </span>
          </div>
        </Reveal>

        <div className="relative min-h-[420px] overflow-hidden rounded-[20px] border border-(--border) bg-(--stage-2) lg:min-h-[520px]">
          {capable ? (
            <div className="absolute inset-0">
            <ProductWall
              variant="bays"
              event={event}
              reducedMotion={reduced}
              inCart={inCartIds}
              onAdd={onAdd}
            />
            </div>
          ) : (
            <div className="grid h-full content-center gap-5 p-5">
              <div className="mono flex items-center justify-between rounded-[10px] border border-(--border) bg-(--surface) px-4 py-3 text-[14px]">
                <span>kava drinks</span>
                <span className={step >= 1 ? "text-(--bad)" : "text-(--muted)"}>{step >= 1 ? "0 exact" : "…"}</span>
              </div>
              <p className={`text-[14px] text-(--text-2) transition-opacity duration-300 ${step >= 2 ? "opacity-100" : "opacity-0"}`}>
                {KAVA.message}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {step >= 2
                  ? KAVA.products.slice(0, 3).map((p, i) => <ResultCard key={`${p.id}-${event.seq}`} p={p} index={i} />)
                  : [0, 1, 2].map((i) => <div key={i} className="aspect-[4/5] rounded-[12px] border border-dashed border-(--border)" />)}
              </div>
            </div>
          )}
          <span className="label pointer-events-none absolute top-4 left-4 text-[10.5px] text-(--muted)">Bay 4 · Drinks</span>
        </div>
      </div>
    </section>
  );
}
