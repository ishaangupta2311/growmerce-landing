"use client";

import { useEffect, useRef, useState } from "react";
import { refine, search, type SearchOutcome } from "@/components/proto/search-engine";
import { useSearchLog } from "@/components/proto/search-log";
import { ResultRow, useCart } from "./ProductCard";
import Reveal from "./Reveal";
import { ParseTags } from "./Hero";

const START = search("skincare");
const FOLLOW = "only under $20";

/**
 * "Narrowing you can watch": a results list for "skincare", and a follow-up
 * that types itself when the section arrives. Rows that fail the new filter
 * have their price struck, then fold away. The visitor can type their own.
 */
export default function Assistant() {
  const [list, setList] = useState<SearchOutcome>(START);
  const [prev, setPrev] = useState<SearchOutcome | null>(null);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"start" | "typing" | "strike" | "fold" | "done">("start");
  const [pending, setPending] = useState<SearchOutcome | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const { count } = useCart();
  const addLog = useSearchLog((s) => s.add);

  const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  /* Cancel whatever is animating. A narrowing caught mid-fold is finished on
     the spot rather than abandoned, so the list never sticks half-struck and
     the next follow-up refines what the visitor just watched apply. */
  const interrupt = () => {
    clear();
    if (pending) {
      setList(pending);
      setPrev(null);
      setPending(null);
      setPhase("done");
      return pending;
    }
    return list;
  };

  const apply = (text: string, from: SearchOutcome, log: boolean) => {
    const next = refine(from, text);
    setPrev(from);
    setPending(next);
    setPhase("strike");
    at(380, () => setPhase("fold"));
    at(380 + 420, () => {
      setList(next);
      setPrev(null);
      setPending(null);
      setPhase("done");
    });
    if (log) addLog({ query: `${from.query} → ${text}`, results: next.products.length, zeroResult: next.zeroResult, recoveredTo: next.recovery?.offered, reply: next.message });
  };

  const autoplay = () => {
    clear();
    setList(START);
    setPrev(null);
    setTyped("");
    setPhase("typing");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTyped(FOLLOW);
      apply(FOLLOW, START, false);
      return;
    }
    for (let i = 1; i <= FOLLOW.length; i++) at(300 + i * 55, () => setTyped(FOLLOW.slice(0, i)));
    at(300 + FOLLOW.length * 55 + 450, () => apply(FOLLOW, START, false));
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          autoplay();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = prev ?? list;
  const keep = new Set((pending ?? shown).products.map((p) => p.id));

  return (
    <section id="assistant" className="border-b border-(--hair)">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-[minmax(0,0.55fr)_minmax(0,0.45fr)] lg:items-center lg:gap-20 lg:py-28">
        <div ref={ref} className="order-2 lg:order-1">
          <div className="overflow-hidden rounded-[16px] border border-(--border) bg-(--surface)">
            <div className="flex items-center justify-between border-b border-(--border) px-5 py-3.5">
              <p className="mono text-[14px] text-(--text)">
                <span className="text-(--muted)">search ·</span> {list === START && !prev ? "skincare" : `skincare → ${list.query}`}
              </p>
              <p className="mono text-[12px] text-(--text-2)" aria-live="polite">
                CART · {count}
              </p>
            </div>
            <div className="px-5 pt-3">
              <ParseTags readings={list === START ? START.readings : [...START.readings, ...list.readings]} />
            </div>
            <div className="divide-y divide-(--border) px-5">
              {shown.products.map((p) => {
                const out = !keep.has(p.id);
                return (
                  <div
                    key={p.id}
                    className="grid transition-[grid-template-rows,opacity] duration-[320ms] ease-[var(--ease-quart)]"
                    style={{ gridTemplateRows: out && phase === "fold" ? "0fr" : "1fr", opacity: out && phase === "fold" ? 0 : 1 }}
                  >
                    <div className="overflow-hidden">
                      <ResultRow p={p} struck={out && (phase === "strike" || phase === "fold")} />
                    </div>
                  </div>
                );
              })}
            </div>
            <form
              className="flex items-center gap-3 border-t border-(--border) bg-(--stage-2) px-5 py-3"
              onSubmit={(e) => {
                e.preventDefault();
                const t = typed.trim();
                if (!t) return;
                apply(t, interrupt(), true);
              }}
            >
              <span className="label text-[10.5px] text-(--muted)">Ask</span>
              <input
                value={typed}
                onChange={(e) => {
                  interrupt();
                  setTyped(e.target.value);
                }}
                aria-label="Ask a follow-up"
                placeholder="only under $20, cheapest first, show me sunscreen instead…"
                className="mono min-w-0 flex-1 bg-transparent text-[14px] text-(--text) outline-none placeholder:text-(--muted)"
              />
              <button type="submit" className="btn btn-signal h-9 px-3 text-[13px]">
                Ask
              </button>
            </form>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-[13.5px] text-(--muted)">{phase === "done" ? list.message : " "}</p>
            <button type="button" onClick={autoplay} className="mono text-[12px] tracking-[0.12em] text-(--text-2) uppercase hover:text-(--signal)">
              ↻ Replay
            </button>
          </div>
        </div>

        <Reveal className="order-1 lg:order-2">
          <p className="label text-(--signal)">The assistant is the search bar</p>
          <h2 className="h2 mt-4">Narrowing you can watch.</h2>
          <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.6] text-(--text-2)">
            “Only under $20” drops the rest in place. “Show me sunscreen instead” swaps the shelf. Add to cart straight
            from the results. No chat window, no second search, no starting over.
          </p>
          <ul className="mono mt-8 grid gap-2 text-[13px] text-(--text-2)">
            <li>
              <span className="text-(--signal)">→</span> follow-ups keep the context
            </li>
            <li>
              <span className="text-(--signal)">→</span> filters combine, adjust or reset by talking
            </li>
            <li>
              <span className="text-(--signal)">→</span> add to cart without leaving the results
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
