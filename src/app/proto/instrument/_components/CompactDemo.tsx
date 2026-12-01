"use client";

import { useId } from "react";
import { looksLikeFollowUp, SAMPLE_FOLLOW_UPS, SAMPLE_QUERIES } from "@/components/proto/search-engine";
import { useDemoSearch } from "@/components/proto/useDemoSearch";
import { ResultCard, useCart } from "./ProductCard";
import { ParseTags } from "./Hero";


/** The live search without the wall: bar, what it understood, and the shelf as cards. */
export default function CompactDemo({ samples = SAMPLE_QUERIES }: { samples?: string[] }) {
  const { state, setInput, submit, followUp, takeOver } = useDemoSearch({ samples });
  const { count } = useCart();
  const id = useId();
  const outcome = state.outcome;
  return (
    <div className="rounded-[20px] border border-(--border) bg-(--stage-2) p-4 sm:p-6">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const q = state.input.trim();
          if (!q) return;
          if (outcome && !state.autoplay && looksLikeFollowUp(q)) followUp(q);
          else submit(q);
        }}
        className="flex h-14 items-center gap-3 rounded-[10px] border border-(--border) bg-(--surface) pr-2 pl-4 focus-within:border-(--signal)/50"
      >
        <label htmlFor={id} className="sr-only">
          Search the demo store
        </label>
        <svg viewBox="0 0 20 20" className="size-4 shrink-0 text-(--signal)" fill="currentColor" aria-hidden>
          <path d="M10 1.5c.4 3.9 2.3 6.1 6.5 6.5-4.2.4-6.1 2.6-6.5 6.5-.4-3.9-2.3-6.1-6.5-6.5 4.2-.4 6.1-2.6 6.5-6.5Z" />
        </svg>
        <input
          id={id}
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
          placeholder="Search like a shopper would…"
          className="mono min-w-0 flex-1 bg-transparent text-[15px] text-(--text) outline-none placeholder:text-(--muted)"
        />
        <span className="mono hidden text-[11px] text-(--muted) sm:inline">{count ? `CART · ${count}` : ""}</span>
        <button type="submit" className="btn btn-signal h-10 px-4">
          Search
        </button>
      </form>
      <div className="mt-3 min-h-[56px]">
        {state.phase === "ai" && outcome ? (
          <div className="fade">
            <ParseTags readings={outcome.readings} />
            <p className="mt-2.5 text-[14px] text-(--text-2)" aria-live="polite">
              <span className="label mr-2 text-[10.5px] text-(--muted)">Assistant</span>
              {outcome.message}
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {samples.slice(0, 4).map((q) => (
              <button key={q} type="button" onClick={() => submit(q)} className="mono rounded-[6px] border border-(--border) px-2.5 py-1.5 text-[12px] text-(--text-2) hover:text-(--text)">
                {q}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" key={`${outcome?.query}-${state.thread.length}`}>
        {(outcome?.products.slice(0, 6) ?? []).map((p, i) => (
          <ResultCard key={p.id} p={p} index={i} dim={state.phase !== "ai"} />
        ))}
        {!outcome
          ? Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[4/5] rounded-[12px] border border-dashed border-(--border)" />)
          : null}
      </div>
      {outcome && state.phase === "ai" ? (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="label mr-1 text-[10.5px] text-(--muted)">Refine</span>
          {SAMPLE_FOLLOW_UPS.map((f) => (
            <button key={f} type="button" onClick={() => followUp(f)} className="mono rounded-[6px] border border-(--border) px-2.5 py-1.5 text-[12px] text-(--text-2) hover:border-(--signal)/50 hover:text-(--text)">
              {f}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
