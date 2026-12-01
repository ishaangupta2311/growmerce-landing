"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { useSearchLog, type LoggedSearch } from "@/components/proto/search-log";
import type { FunnelValues } from "@/components/proto/r2/prism/types";

/**
 * What the visitor has done on the Growsearch page, for the bench and the
 * dashboard. Searches and adds come from the shared session log (so a search
 * run on another prototype page still counts); demo checkouts live here,
 * because the shared log does not store them.
 *
 * A follow-up ("only under $30") refines the answer on screen; the log
 * records it like any query, but it is not a new search (src/lib/faqs.ts),
 * so the demo marks the entry and the funnel counts it under the search it
 * refined. Its results still pour into Results.
 */

type State = { orders: number; orderTotal: number; followUps: string[] };
type Action = { type: "checkout"; total: number } | { type: "followUp"; id: string } | { type: "hydrate"; followUps: string[] };

const KEY = "gm-prism-followups";

const reducer = (s: State, a: Action): State => {
  switch (a.type) {
    case "checkout":
      return { ...s, orders: s.orders + 1, orderTotal: s.orderTotal + a.total };
    case "followUp":
      return s.followUps.includes(a.id) ? s : { ...s, followUps: [...s.followUps, a.id] };
    case "hydrate":
      return { ...s, followUps: Array.from(new Set([...s.followUps, ...a.followUps])) };
  }
};

export type FunnelSearch = LoggedSearch & { followUp: boolean };

type Ctx = {
  /** Searches, products shown, adds, demo checkouts. Visitor only. */
  counts: FunnelValues;
  /** Searches with no exact match (recovered ones included). */
  empty: number;
  searches: FunnelSearch[];
  orders: number;
  orderTotal: number;
  checkout: (total: number) => void;
  /** Flag the log entry the demo just wrote as a follow-up, not a new search. */
  markFollowUp: (id: string | undefined) => void;
};

const FunnelCtx = createContext<Ctx | null>(null);

export function FunnelProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { orders: 0, orderTotal: 0, followUps: [] });
  /* Stable selectors (zustand v5): pick the arrays, derive outside. */
  const searches = useSearchLog((s) => s.searches);
  const cart = useSearchLog((s) => s.cart);
  const checkout = useCallback((total: number) => dispatch({ type: "checkout", total }), []);
  const markFollowUp = useCallback((id: string | undefined) => {
    if (id) dispatch({ type: "followUp", id });
  }, []);

  /* The log survives moving between pages (sessionStorage); so must the
     follow-up flags, or those entries would count as searches on return. */
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || "[]") as unknown;
      if (Array.isArray(saved) && saved.length) dispatch({ type: "hydrate", followUps: saved.filter((x): x is string => typeof x === "string") });
    } catch {
      /* Nothing saved, or storage unavailable: start clean. */
    }
  }, []);
  useEffect(() => {
    if (!state.followUps.length) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state.followUps));
    } catch {
      /* Private mode or a full store: the flags just live in memory. */
    }
  }, [state.followUps]);

  const value = useMemo<Ctx>(() => {
    const mine: FunnelSearch[] = searches.filter((x) => x.mine).map((x) => ({ ...x, followUp: state.followUps.includes(x.id) }));
    const fresh = mine.filter((x) => !x.followUp);
    const results = mine.reduce((n, x) => n + x.results, 0);
    const empty = mine.filter((x) => x.zeroResult).length;
    return {
      counts: [fresh.length, results, cart.length, state.orders],
      empty,
      searches: mine,
      orders: state.orders,
      orderTotal: state.orderTotal,
      checkout,
      markFollowUp,
    };
  }, [searches, cart, state, checkout, markFollowUp]);

  return <FunnelCtx.Provider value={value}>{children}</FunnelCtx.Provider>;
}

export function useFunnel(): Ctx {
  const ctx = useContext(FunnelCtx);
  if (!ctx) throw new Error("useFunnel needs a FunnelProvider");
  return ctx;
}

/** Vessel levels: the demo store's baseline, raised by the visitor's own numbers. */
export function funnelLevels(counts: FunnelValues): FunnelValues {
  const base: FunnelValues = [0.42, 0.36, 0.24, 0.16];
  const max = Math.max(1, ...counts);
  return base.map((b, i) => Math.min(0.92, b + (counts[i] / max) * 0.5 * (counts[i] > 0 ? 1 : 0))) as FunnelValues;
}
