"use client";

/**
 * The visitor's own searches, as the merchant would see them.
 *
 * Every query typed into a prototype's demo search lands here, and the
 * merchant-insights sections read it back: the zero-result term you just
 * typed shows up in "what shoppers wanted that you don't stock". Seeded with
 * a believable month of traffic so the panel is never empty, and kept in
 * sessionStorage so it survives moving between a prototype's pages.
 */

import { useEffect } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type JourneyEvent = {
  kind: "click" | "cart";
  productId: string;
  name: string;
  price: number;
  at: number;
};

export type LoggedSearch = {
  id: string;
  query: string;
  results: number;
  zeroResult: boolean;
  recoveredTo?: string;
  /** The assistant's line, for the journey replay. */
  reply?: string;
  at: number;
  /** True for the visitor's own searches. */
  mine: boolean;
  /** What the visitor did with this search's results. */
  events: JourneyEvent[];
};

export type TopTerm = { term: string; searches: number; ctr: number; carts: number; revenue: number; zero: boolean };

/* A month in the life of the demo store. Numbers chosen to add up: the
   revenue column is carts × conversion × average order, roughly. */
export const SEEDED_TERMS: TopTerm[] = [
  { term: "linen shirt", searches: 1284, ctr: 0.62, carts: 311, revenue: 9330, zero: false },
  { term: "gift for a coffee lover", searches: 840, ctr: 0.57, carts: 196, revenue: 6860, zero: false },
  { term: "rain jacket", searches: 612, ctr: 0.66, carts: 138, revenue: 12420, zero: false },
  { term: "kava drinks", searches: 398, ctr: 0.41, carts: 61, revenue: 732, zero: true },
  { term: "skincare under 20", searches: 377, ctr: 0.71, carts: 120, revenue: 1920, zero: false },
  { term: "sandals", searches: 254, ctr: 0.22, carts: 18, revenue: 1710, zero: true },
  { term: "noise cancelling headphones", searches: 231, ctr: 0.68, carts: 49, revenue: 9751, zero: false },
  { term: "strip", searches: 2, ctr: 0, carts: 0, revenue: 0, zero: true },
];

export const SEEDED_TOTALS = {
  searches: 4912,
  visitors: 2207,
  ctr: 0.58,
  addToCart: 0.19,
  zeroRate: 0.043,
  /** Before Growsearch, on the store's native search. */
  zeroRateBefore: 0.31,
  revenue: 48960,
  avgResponseMs: 212,
};

type LogState = {
  searches: LoggedSearch[];
  /** Items added to the demo cart this session. */
  cart: JourneyEvent[];
  add: (s: Omit<LoggedSearch, "at" | "mine" | "id" | "events">) => void;
  /** Attach a click or add-to-cart to the latest search (or the given one). */
  track: (kind: JourneyEvent["kind"], product: { id: string; name: string; price: number }, searchId?: string) => void;
  clear: () => void;
};

let counter = 0;

export const useSearchLog = create<LogState>()(
  persist(
    (set) => ({
      searches: [],
      cart: [],
      add: (s) =>
        set((st) => ({
          searches: [
            { ...s, id: `s${Date.now().toString(36)}${(counter++).toString(36)}`, at: Date.now(), mine: true, events: [] },
            ...st.searches,
          ].slice(0, 40),
        })),
      track: (kind, product, searchId) =>
        set((st) => {
          const event: JourneyEvent = { kind, productId: product.id, name: product.name, price: product.price, at: Date.now() };
          const target = searchId ?? st.searches[0]?.id;
          return {
            searches: st.searches.map((x) => (x.id === target ? { ...x, events: [...x.events, event] } : x)),
            cart: kind === "cart" ? [...st.cart, event] : st.cart,
          };
        }),
      clear: () => set({ searches: [], cart: [] }),
    }),
    {
      name: "gm-proto-search-log",
      storage: createJSONStorage(() => sessionStorage),
      version: 2,
      /* Rehydrated after mount (useSearchLogHydration), so the server render
         and the first client render agree and React does not bail out. */
      skipHydration: true,
    },
  ),
);

/** Call once near the top of a prototype's layout. */
export function useSearchLogHydration() {
  useEffect(() => {
    void useSearchLog.persist.rehydrate();
  }, []);
}

/**
 * A seeded journey for the replay panel when the visitor has not made one:
 * one shopper, one sentence, one sale.
 */
export const SEEDED_JOURNEY: { at: string; kind: "search" | "reply" | "click" | "cart" | "checkout"; text: string }[] = [
  { at: "12:04:31", kind: "search", text: "searched “linen shirt but not white”" },
  { at: "12:04:32", kind: "reply", text: "assistant: 4 matches, none in white." },
  { at: "12:04:41", kind: "click", text: "opened Linen Shirt, sage" },
  { at: "12:04:55", kind: "cart", text: "added to cart, $34" },
  { at: "12:06:10", kind: "checkout", text: "checked out, $34" },
];
