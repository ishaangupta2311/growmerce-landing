"use client";

import { useState } from "react";
import { PLAN_BUY_URL } from "@/components/proto/actions";
import Reveal from "./Reveal";
import { Beacon, Check, Compass, Globe } from "./icons";

import { INCLUDED, PLANS } from "./plans";

const GLYPH = { beacon: Beacon, compass: Compass, globe: Globe };

/** S8 and the pricing page: a toggle, three cards, everything in all three. */
export default function PricingCards({ billing: initial = "monthly" }: { billing?: "monthly" | "yearly" }) {
  const [yearly, setYearly] = useState(initial === "yearly");
  return (
    <div>
      <Reveal className="flex items-center justify-center gap-3 text-[15px]">
        <span className={yearly ? "text-(--ink-3)" : "font-medium text-(--ink)"}>Monthly</span>
        <button type="button" role="switch" aria-checked={yearly} aria-label="Bill yearly" className="toggle" onClick={() => setYearly((v) => !v)} />
        <span className={yearly ? "font-medium text-(--ink)" : "text-(--ink-3)"}>Yearly</span>
        <span className="pill pill-green">save 7–15%</span>
      </Reveal>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {PLANS.map((p, i) => {
          const G = GLYPH[p.glyph];
          return (
            <Reveal key={p.id} delay={i * 60} className={`card flex flex-col p-7 text-left max-md:p-6 ${p.featured ? "border-[1.5px] border-(--ink) max-lg:order-first" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2.5">
                  <G className="text-(--ink-3)" />
                  <span className="h3 text-[20px]">{p.name}</span>
                </span>
                {p.featured ? <span className="pill pill-green">Most picked</span> : null}
              </div>
              <p className="mt-2 text-[14.5px] text-(--ink-2)">{p.line}</p>
              <div key={yearly ? "y" : "m"} className="fade mt-7 flex items-baseline gap-2">
                <span className="serif text-[56px] leading-none tracking-[-0.02em]">${yearly ? p.yearly.toLocaleString("en-US") : p.monthly}</span>
                <span className="text-[15px] text-(--ink-3)">/{yearly ? "year" : "month"}</span>
                {yearly ? <span className="pill pill-green ml-1">save {p.save}%</span> : null}
              </div>
              <p className="mono mt-3 text-[12.5px] tracking-[0.02em] text-(--ink-2)">{p.searches}</p>

              <a href={PLAN_BUY_URL} target="_blank" rel="noopener noreferrer" className={`btn mt-7 w-full ${p.featured ? "btn-primary" : "btn-secondary"}`}>
                Start 14-day trial
              </a>

              <p className="eyebrow mt-8 text-(--ink-3)">Everything included</p>
              <ul className="mt-4 space-y-2.5">
                {INCLUDED.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14.5px] text-(--ink-2)">
                    <Check className="mt-0.5 shrink-0 text-(--green)" />
                    {f}
                  </li>
                ))}
              </ul>
            </Reveal>
          );
        })}
      </div>
      <Reveal className="mt-7 text-center text-[14px] text-(--ink-3)">Billed through Shopify. No revenue share, no seat minimums. Cancel any time.</Reveal>
    </div>
  );
}
