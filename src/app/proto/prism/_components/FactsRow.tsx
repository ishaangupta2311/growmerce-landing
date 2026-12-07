"use client";

import s from "../prism.module.css";
import Reveal from "./Reveal";

/* True facts only (round2.md §4.3): this row replaces the stats row we cannot
   honestly fill. The home hero renders the same four. */
export const FACTS = [
  { n: "14 days", small: "free", tag: "Trial" },
  { n: "$49", small: "/ month, from", tag: "Pricing" },
  { n: "Minutes", small: "to install", tag: "Setup" },
  { n: "No", small: "revenue share", tag: "Billing" },
];

export default function FactsRow({ className = "" }: { className?: string }) {
  return (
    <div className={`${s.facts} ${className}`} style={{ marginTop: 0 }}>
      {FACTS.map((f, i) => (
        <Reveal key={f.tag} delay={i * 70} className={`${s.fact} ${s.glass} ${s.lift}`}>
          <span className={s.factN}>
            {f.n}
            <small>{f.small}</small>
          </span>
          <span className={s.tag}>{f.tag}</span>
        </Reveal>
      ))}
    </div>
  );
}
