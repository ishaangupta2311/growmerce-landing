"use client";

/**
 * The state behind a prototype's live search, with no opinion about how it
 * looks. A prototype renders `state` however it likes and calls the actions.
 *
 * Two beats per search, because that is the product's speed story: the
 * native results land at once (`phase: "native"`), and the AI layer —
 * chips, the assistant line, recovery — arrives a moment later (`"ai"`).
 *
 * Until the visitor touches it, the bar runs itself: it types a sample
 * query, shows the answer, waits, and moves on. The first keystroke, focus
 * or click hands it over for good.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { refine, search, SAMPLE_QUERIES, type SearchOutcome } from "./search-engine";
import { useSearchLog } from "./search-log";

export type Phase = "idle" | "typing" | "native" | "ai";

export type DemoSearchState = {
  /** What is in the input right now. */
  input: string;
  phase: Phase;
  outcome: SearchOutcome | null;
  /** Each answer in the current conversation, oldest first. */
  thread: SearchOutcome[];
  /** True while the bar is still demoing itself. */
  autoplay: boolean;
};

type Options = {
  /** Start the self-typing demo. Default true. */
  autoplay?: boolean;
  /** Queries the autoplay cycles through. */
  samples?: string[];
  /** ms per character while auto-typing. */
  typeSpeed?: number;
  /** ms an autoplayed answer stays up before the next one is typed. */
  dwell?: number;
  /** ms between native results and the AI layer. */
  aiDelay?: number;
  /** Log searches to the merchant panel. Default true. */
  log?: boolean;
  /**
   * Hold the self-demo between samples (e.g. while the bar is off screen).
   * It finishes the sample it is on, waits, and carries on when unpaused, so
   * a panel nobody is looking at never changes size under the reader.
   */
  paused?: boolean;
};

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function useDemoSearch(opts: Options = {}) {
  const {
    autoplay: autoplayOpt = true,
    samples = SAMPLE_QUERIES,
    typeSpeed = 42,
    dwell = 4200,
    aiDelay = 520,
    log = true,
    paused = false,
  } = opts;

  const [state, setState] = useState<DemoSearchState>({
    input: "",
    phase: "idle",
    outcome: null,
    thread: [],
    autoplay: autoplayOpt,
  });
  const timers = useRef<number[]>([]);
  /* The latest state, for actions that must read it without doing their
     side effects inside a setState updater (StrictMode runs those twice). */
  const live = useRef(state);
  useEffect(() => {
    live.current = state;
  });
  const autoplayRef = useRef(autoplayOpt);
  const pausedRef = useRef(paused);
  /* The next sample to type, parked while paused. */
  const parked = useRef<number | null>(null);
  const resume = useRef<(index: number) => void>(() => {});
  const addLog = useSearchLog((s) => s.add);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const reveal = useCallback(
    (outcome: SearchOutcome, mode: "new" | "follow", fromVisitor: boolean) => {
      setState((s) => ({
        ...s,
        phase: "native",
        outcome,
        thread: mode === "new" ? [outcome] : [...s.thread, outcome],
      }));
      later(() => setState((s) => ({ ...s, phase: "ai" })), reducedMotion() ? 0 : aiDelay);
      if (log && fromVisitor) {
        addLog({
          query: outcome.query.trim(),
          results: outcome.products.length,
          zeroResult: outcome.zeroResult,
          recoveredTo: outcome.recovery?.offered,
          reply: outcome.message,
        });
      }
    },
    [aiDelay, addLog, log],
  );

  /* ---------------------------------------------------------------- */
  /* Autoplay                                                          */
  /* ---------------------------------------------------------------- */

  /* Runs once, on mount: a local loop rather than a recursive callback, and
     every step checks the flag so the first visitor action stops it dead. */
  useEffect(() => {
    if (!autoplayOpt) return;
    const runSample = (index: number) => {
      if (!autoplayRef.current) return;
      if (pausedRef.current) {
        parked.current = index;
        return;
      }
      const q = samples[index % samples.length];
      if (reducedMotion()) {
        setState((s) => ({ ...s, input: q }));
        reveal(search(q), "new", false);
        later(() => runSample(index + 1), dwell + 2000);
        return;
      }
      setState((s) => ({ ...s, input: "", phase: "typing" }));
      for (let i = 1; i <= q.length; i++) {
        later(() => {
          if (!autoplayRef.current) return;
          setState((s) => ({ ...s, input: q.slice(0, i) }));
        }, i * typeSpeed + (Math.random() * typeSpeed) / 2);
      }
      later(() => {
        if (!autoplayRef.current) return;
        reveal(search(q), "new", false);
        later(() => runSample(index + 1), dwell);
      }, q.length * typeSpeed + 380);
    };
    resume.current = runSample;
    later(() => runSample(0), 900);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused && parked.current !== null && autoplayRef.current) {
      const index = parked.current;
      parked.current = null;
      resume.current(index);
    }
  }, [paused]);

  /* ---------------------------------------------------------------- */
  /* Visitor actions                                                   */
  /* ---------------------------------------------------------------- */

  /** Stop the self-demo. Keeps whatever answer is on screen. */
  const takeOver = useCallback(() => {
    if (!autoplayRef.current) return;
    autoplayRef.current = false;
    clearTimers();
    setState((s) => ({ ...s, autoplay: false, phase: s.outcome ? "ai" : "idle" }));
  }, []);

  const setInput = useCallback(
    (input: string) => {
      takeOver();
      setState((s) => ({ ...s, input }));
    },
    [takeOver],
  );

  /** Run a fresh search for `q` (or the current input). */
  const submit = useCallback(
    (q?: string) => {
      takeOver();
      clearTimers();
      const query = (q ?? live.current.input).trim();
      if (!query) return;
      setState((s) => ({ ...s, input: query }));
      reveal(search(query), "new", true);
    },
    [reveal, takeOver],
  );

  /** Refine the current answer with a follow-up ("only under $20"). */
  const followUp = useCallback(
    (text: string) => {
      takeOver();
      clearTimers();
      const t = text.trim();
      if (!t) return;
      const prev = live.current.outcome;
      reveal(prev ? refine(prev, t) : search(t), prev ? "follow" : "new", true);
    },
    [reveal, takeOver],
  );

  const reset = useCallback(() => {
    takeOver();
    clearTimers();
    setState((s) => ({ ...s, input: "", phase: "idle", outcome: null, thread: [] }));
  }, [takeOver]);

  useEffect(() => clearTimers, []);

  return { state, setInput, submit, followUp, reset, takeOver };
}

/** True once the component has mounted: gate anything read from sessionStorage. */
const noopSubscribe = () => () => {};
export function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
