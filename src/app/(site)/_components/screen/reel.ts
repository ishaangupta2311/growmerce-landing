/* Plain-word readings of an engine outcome. The engine says "INTENT" and
   "≤ $50"; a shop owner says "need" and "budget". Nothing is invented here:
   every note is one of the engine's own readings, relabelled. */

import type { Product } from "@/components/proto/catalog";
import { locateReadings, search, type ReadingKind, type SearchOutcome } from "@/components/proto/search-engine";

export type Note = { kind: ReadingKind; label: string; text: string };

/** What was understood, in the order the shopper typed it. */
export function notes(o: SearchOutcome): Note[] {
  const out: Note[] = [];
  const needs: string[] = [];
  for (const { reading: r } of locateReadings(o.query, o.readings)) {
    if (!r) continue;
    if (r.kind === "fix") out.push({ kind: r.kind, label: "Typo fixed", text: `${r.phrase} → ${r.value.replace(/^→\s*/, "")}` });
    else if (r.kind === "price") out.push({ kind: r.kind, label: "Budget", text: r.phrase });
    else if (r.kind === "exclude") out.push({ kind: r.kind, label: "Left out", text: r.value });
    else if (r.kind === "unstocked") out.push({ kind: r.kind, label: "Not sold here", text: r.phrase });
    else if (r.kind === "intent") needs.push(r.phrase);
  }
  if (needs.length) out.push({ kind: "intent", label: needs.length > 1 ? "Needs" : "Need", text: needs.join(" · ") });
  return out;
}

export type Seg = { text: string; kind?: ReadingKind; start: number };

/** The query cut into understood and plain stretches, each knowing where its first letter sits. */
export function segments(o: SearchOutcome): Seg[] {
  const segs: Seg[] = [];
  let at = 0;
  for (const part of locateReadings(o.query, o.readings)) {
    segs.push({ text: part.text, kind: part.reading?.kind, start: at });
    at += part.text.length;
  }
  return segs;
}

/** What the same search without its condition would also have shown: the products the condition removed. */
export function leftOut(baseQuery: string, kept: Product[]): Product[] {
  const ids = new Set(kept.map((p) => p.id));
  return search(baseQuery).products.filter((p) => !ids.has(p.id));
}

const WHY: Record<string, string> = { warm: "warm", rain: "for rain", commute: "for the commute", waterproof: "waterproof" };

/** Which of the shopper's needs a product carries, from its own catalogue tags. */
export function reasons(o: SearchOutcome, p: Product): string[] {
  return o.readings
    .filter((r) => r.kind === "intent" && p.tags.includes(r.value))
    .map((r) => WHY[r.value] ?? r.value);
}

/** One line for the owner's log. */
export function logLine(o: SearchOutcome): { tag?: string; result: string; gap: boolean } {
  const n = o.products.length;
  if (o.recovery) return { tag: "Not sold here", result: `Showed ${n} close matches`, gap: true };
  return { tag: o.correctedQuery ? "Typo fixed" : undefined, result: `Found ${n}`, gap: false };
}
