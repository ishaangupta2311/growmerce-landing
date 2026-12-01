"use client";

import { useMemo, useState } from "react";
import { locateReadings, search } from "@/components/proto/search-engine";
import Reveal from "./Reveal";

const SENTENCES = [
  "something warm for a rainy commute, under $40",
  "linen shirt but not white",
  "linnen shrit",
  "gift for someone who loves coffee",
  "kava drinks",
];

const CARDS = [
  { n: "01", k: "Reads", body: "Price, colour, material, negation, occasion, intent. Every word is used; none are required." },
  { n: "02", k: "Fixes", body: "“linnen shrit” becomes linen shirt before anything is ranked. No “did you mean”." },
  { n: "03", k: "Falls back", body: "No kava in stock? It says so, and offers the calming botanical drinks you do have." },
];

/** The sentence, huge, with a bracket under every word Growsearch used. */
export function XRaySentence({ sentence, size = "lg" }: { sentence: string; size?: "lg" | "md" }) {
  const runs = useMemo(() => locateReadings(sentence, search(sentence).readings), [sentence]);
  return (
    <p
      key={sentence}
      className={`display text-(--text) ${size === "lg" ? "text-[clamp(30px,5vw,64px)] leading-[1.75]" : "text-[clamp(24px,3vw,36px)] leading-[1.9]"}`}
      aria-label={sentence}
    >
      {runs.map((r, i) =>
        r.reading ? (
          <span key={i} className="relative inline-block whitespace-nowrap" aria-hidden>
            <span className="fade">{r.text}</span>
            {/* The bracket: three borders, revealed left to right. CSS rather
                than an SVG stroke, so it stays crisp at every width. */}
            <span
              aria-hidden
              className={`absolute inset-x-[0.04em] -bottom-[0.08em] h-[0.14em] border-x-[1.5px] border-b-[1.5px] wipe ${
                r.reading.kind === "unstocked" ? "border-(--bad)" : "border-(--signal)"
              }`}
              style={{ animationDelay: `${120 + i * 90}ms` }}
            />
            <span
              className={`mono pop absolute top-full left-0 mt-[0.32em] rounded-[4px] px-1.5 py-1 text-[11px] leading-none tracking-[0.06em] whitespace-nowrap ${
                r.reading.kind === "unstocked" ? "bg-[rgba(240,97,74,0.14)] text-(--bad)" : "bg-(--signal-tint) text-(--signal)"
              }`}
              style={{ animationDelay: `${300 + i * 90}ms` }}
            >
              {r.reading.label} {r.reading.value}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden className="text-(--text)/45">
            {r.text}
          </span>
        ),
      )}
    </p>
  );
}

export default function XRay() {
  const [i, setI] = useState(0);
  return (
    <section id="xray" className="border-b border-(--hair) bg-(--stage-2)">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 lg:py-28">
        <Reveal>
          <p className="label text-(--signal)">How it reads a sentence</p>
          <h2 className="h2 mt-4 max-w-[18ch]">Every word is a filter. None of them are required.</h2>
        </Reveal>

        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-20">
          <div>
            <div className="min-h-[3.6em] max-w-[1000px] text-[clamp(30px,5vw,64px)]">
              <XRaySentence sentence={SENTENCES[i]} />
            </div>
            <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Pick a sentence">
              {SENTENCES.map((s, j) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={i === j}
                  onClick={() => setI(j)}
                  className={`mono rounded-[6px] border px-3 py-2 text-[12.5px] transition-colors ${
                    i === j ? "border-(--signal)/60 bg-(--signal-tint) text-(--signal)" : "border-(--border) text-(--text-2) hover:text-(--text)"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <ol className="grid gap-3 self-start">
            {CARDS.map((c, j) => (
              <Reveal as="li" key={c.n} delay={j * 80} className="rounded-[12px] border border-(--border) bg-(--surface) p-5">
                <p className="label text-(--muted)">
                  <span className="text-(--signal)">{c.n}</span> {c.k}
                </p>
                <p className="mt-3 text-[15px] leading-[1.55] text-(--text-2)">{c.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
