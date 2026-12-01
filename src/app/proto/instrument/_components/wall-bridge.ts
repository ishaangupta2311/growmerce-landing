"use client";

import { useState, useSyncExternalStore } from "react";
import type { SearchOutcome } from "@/components/proto/search-engine";
import type { WallEvent } from "@/components/proto/instrument/wall/types";

/**
 * Turns the search state into the wall's event stream: one event per answer,
 * classified the way the wall needs it (a lift, a recovery, a narrowing).
 */
export function wallEventFor(outcome: SearchOutcome | null, previous: SearchOutcome | null, isFollowUp: boolean, seq: number): WallEvent {
  if (!outcome) return { seq, kind: "idle" };
  const front = outcome.products.slice(0, 6).map((p) => p.id);
  // A recovery outranks a narrowing: "what about kava" after a search is
  // still a shelf the store doesn't have.
  const r = outcome.recovery;
  if (r && outcome.zeroResult && r.offered !== "closest prices") return { seq, kind: "recover", asked: r.asked, front };
  if (isFollowUp && previous) {
    const before = previous.products.slice(0, 6).map((p) => p.id);
    const dropped = before.filter((id) => !front.includes(id));
    if (dropped.length) return { seq, kind: "filter", front, dropped };
  }
  return { seq, kind: "results", front };
}

export function useWallEvent(outcome: SearchOutcome | null, thread: SearchOutcome[]) {
  // Derived during render (React's "store the previous value" pattern), so
  // the wall gets its event in the same commit as the answer.
  const [st, setSt] = useState<{ outcome: SearchOutcome | null; event: WallEvent }>({
    outcome: null,
    event: { seq: 0, kind: "idle" },
  });
  if (outcome !== st.outcome) {
    const isFollow = thread.length > 1 && thread[thread.length - 1] === outcome;
    setSt({ outcome, event: wallEventFor(outcome, st.outcome, isFollow, st.event.seq + 1) });
  }
  return st.event;
}

/**
 * Whether this device should get the WebGL wall: a wide screen, a GPU, and
 * enough cores and memory to keep it smooth. Everything else gets the 2D
 * version of the same state, which is a first-class layout, not an apology.
 */
export function useWallCapable() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(min-width: 1280px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => {
      if (!window.matchMedia("(min-width: 1280px)").matches) return false;
      const nav = navigator as Navigator & { deviceMemory?: number };
      if ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4) return false;
      return webgl();
    },
    () => false,
  );
}

let webglCache: boolean | undefined;
function webgl() {
  if (webglCache !== undefined) return webglCache;
  try {
    const c = document.createElement("canvas");
    webglCache = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}
