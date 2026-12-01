"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { refine, search, type SearchOutcome } from "@/components/proto/search-engine";
import { useSearchLog } from "@/components/proto/search-log";
import Reveal from "./Reveal";
import { Result } from "./SearchDemo";
import { ArrowIcon, SendIcon } from "./icons";
import { Label } from "./ui";
import { useViewportWidth } from "./useViewport";
import s from "./gs.module.css";

/**
 * Section 3: a glass chat card beside the results. The follow-ups type
 * themselves and the results re-sort live; the first thing the visitor
 * types takes the conversation over. The results grid keeps two rows and
 * the chat a fixed height, so autoplay never moves the page.
 */

const BASE = "gift for someone who loves coffee";
const SCRIPT = ["only under $30", "cheapest first", "in black"];
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Line = { who: "me" | "bot"; text: string };

export default function Assistant() {
  const root = useRef<HTMLDivElement>(null);
  const [outcome, setOutcome] = useState<SearchOutcome>(() => search(BASE));
  const [lines, setLines] = useState<Line[]>(() => [
    { who: "me", text: BASE },
    { who: "bot", text: search(BASE).message },
  ]);
  const [typed, setTyped] = useState("");
  const [mine, setMine] = useState(false);
  const outcomeRef = useRef(outcome);
  const mineRef = useRef(false);
  const visible = useRef(false);
  const timers = useRef<number[]>([]);
  const track = useSearchLog((st) => st.track);
  /* Phones show four results in two rows; wider screens six in two rows. */
  const shown = useViewportWidth() < 640 ? 4 : 6;

  useEffect(() => {
    outcomeRef.current = outcome;
  }, [outcome]);

  /* The autoplay script: wait, type a follow-up, apply it, repeat; loop back
     to the base search at the end. Parked while off screen. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const later = (fn: () => void, ms: number) => {
      timers.current.push(window.setTimeout(fn, ms));
    };
    let step = 0;
    let parked: (() => void) | null = null;
    const run = () => {
      if (mineRef.current) return;
      if (!visible.current) {
        parked = run;
        return;
      }
      if (step >= SCRIPT.length) {
        step = 0;
        const base = search(BASE);
        setOutcome(base);
        setLines([
          { who: "me", text: BASE },
          { who: "bot", text: base.message },
        ]);
        later(run, 3200);
        return;
      }
      const text = SCRIPT[step++];
      if (reducedMotion()) {
        apply(text);
        later(run, 4200);
        return;
      }
      for (let i = 1; i <= text.length; i++) later(() => setTyped(text.slice(0, i)), i * 55);
      later(() => {
        setTyped("");
        apply(text);
        later(run, 3600);
      }, text.length * 55 + 500);
    };
    const apply = (text: string) => {
      const next = refine(outcomeRef.current, text);
      outcomeRef.current = next;
      setOutcome(next);
      setLines((l) => [...l, { who: "me" as const, text }, { who: "bot" as const, text: next.message }].slice(-6));
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (visible.current && parked) {
          const p = parked;
          parked = null;
          p();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    later(run, 2600);
    const t = timers.current;
    return () => {
      io.disconnect();
      t.forEach((x) => window.clearTimeout(x));
      t.length = 0;
    };
  }, []);

  const takeOver = () => {
    if (mineRef.current) return;
    mineRef.current = true;
    timers.current.forEach((x) => window.clearTimeout(x));
    timers.current = [];
    setMine(true);
    setTyped("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = typed.trim();
    if (!text) return;
    takeOver();
    const next = refine(outcomeRef.current, text);
    outcomeRef.current = next;
    setOutcome(next);
    setLines((l) => [...l, { who: "me" as const, text }, { who: "bot" as const, text: next.message }].slice(-6));
    setTyped("");
    // A follow-up refines the search on screen; it is not logged as a new search.
  };

  return (
    <section className={`${s.assistant} ${s.section}`} aria-labelledby="assistant-title">
      <div className="ln-wrap">
        <Reveal className={s.head}>
          <h2 id="assistant-title" className="ln-h2">
            A shop assistant, built in.
          </h2>
        </Reveal>

        <div ref={root} className={s.aStage}>
          <Reveal className={`ln-glass ${s.aResults}`}>
            <div className="flex items-center justify-between gap-3">
              <Label dot>Results</Label>
              <Label>{Math.min(shown, outcome.products.length)} showing</Label>
            </div>
            <div className={s.aGrid}>
              {outcome.products.slice(0, shown).map((p, i) => (
                <Result key={`${outcome.query}-${p.id}`} p={p} i={i} onAdd={() => track("cart", p)} />
              ))}
            </div>
          </Reveal>

          <Reveal className={`ln-glass ${s.chat}`} delay={120}>
            <Label dot="blue">Assistant {mine ? "· yours" : ""}</Label>
            {/* Announced once the visitor has taken over; the scripted demo stays quiet. */}
            <div className={s.log} aria-live={mine ? "polite" : "off"}>
              {lines.map((l, i) => (
                <p key={`${i}-${l.text}`} className={`${s.bubble} ${l.who === "me" ? s.me : s.bot}`}>
                  {l.text}
                </p>
              ))}
            </div>
            <form onSubmit={onSubmit} className={`${s.follow} ${s.chatInput}`}>
              <SendIcon />
              <input
                value={typed}
                onChange={(e) => {
                  takeOver();
                  setTyped(e.target.value);
                }}
                onFocus={takeOver}
                placeholder="Say something about these…"
                aria-label="Refine the results"
              />
              <button type="submit" aria-label="Send">
                <ArrowIcon strokeWidth={2.2} />
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
