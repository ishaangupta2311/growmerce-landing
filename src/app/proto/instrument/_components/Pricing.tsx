"use client";

import { useState } from "react";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import Reveal from "./Reveal";
import { INCLUDED, PLANS } from "./plans";

export function PlanCards() {
  const [yearly, setYearly] = useState(false);
  return (
    <div>
      <div className="flex justify-center">
        <div role="group" aria-label="Billing period" className="inline-flex rounded-[10px] border border-(--border) bg-(--stage-2) p-1">
          {[false, true].map((y) => (
            <button
              key={String(y)}
              type="button"
              aria-pressed={yearly === y}
              onClick={() => setYearly(y)}
              className={`rounded-[7px] px-5 py-2 text-[14px] transition-colors ${yearly === y ? "bg-(--surface-2) text-(--text)" : "text-(--text-2) hover:text-(--text)"}`}
            >
              {y ? (
                <>
                  Yearly <span className="mono ml-1 text-[11.5px] text-(--signal)">save 7–15%</span>
                </>
              ) : (
                "Monthly"
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {PLANS.map((p, i) => (
          <Reveal
            key={p.name}
            delay={i * 60}
            className={`relative flex flex-col rounded-[14px] border bg-(--surface) p-6 ${p.featured ? "order-first border-(--border) lg:order-none" : "border-(--border)"}`}
          >
            {p.featured ? <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] rounded-t-[14px] bg-(--signal)" /> : null}
            <div className="flex items-center justify-between">
              <p className="h3 text-[20px]">{p.name}</p>
              {p.featured ? <span className="label rounded-[4px] bg-(--signal-tint) px-2 py-1 text-[10px] text-(--signal)">Most picked</span> : null}
            </div>
            <p className="mt-1 text-[14px] text-(--muted)">{p.fit}</p>
            <p className="mt-6 flex items-baseline gap-1.5">
              <span className="mono text-[40px] leading-none tracking-[-0.02em]">${yearly ? p.yearly.toLocaleString("en-US") : p.monthly}</span>
              <span className="text-[14px] text-(--muted)">/ {yearly ? "year" : "month"}</span>
            </p>
            <p className="mono mt-2 text-[12px] text-(--text-2)">
              {yearly ? `save ${p.save}% vs monthly` : `or $${p.yearly.toLocaleString("en-US")}/yr, save ${p.save}%`}
            </p>
            <p className="mt-6 border-t border-(--border) pt-5 text-[15px] font-medium">{p.searches}</p>
            <ul className="mt-4 grid gap-2.5 text-[14px] text-(--text-2)">
              {INCLUDED.map((x) => (
                <li key={x} className="flex gap-2.5">
                  <span className="text-(--muted)" aria-hidden>
                    ✓
                  </span>
                  {x}
                </li>
              ))}
            </ul>
            <a
              href={SHOPIFY_APP_LISTING}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn mt-8 w-full ${p.featured ? "btn-signal" : "btn-ghost"}`}
            >
              Start 14-day trial
            </a>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-center text-[14px] text-(--muted)">
        Billed through Shopify. No revenue share, no seat minimums. Cancel any time.
      </p>
    </div>
  );
}

export default function Pricing() {
  return (
    <section id="pricing" className="border-b border-(--hair) bg-(--stage-2)">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 lg:py-28">
        <Reveal className="mx-auto max-w-[720px] text-center">
          <p className="label text-(--signal)">Pricing</p>
          <h2 className="h2 mt-4">Flat price. Whole product.</h2>
          <p className="mx-auto mt-4 max-w-[52ch] text-[17px] leading-[1.6] text-(--text-2)">
            Tiers change how much searching your shoppers do, nothing else. 14-day trial on every plan, no card.
          </p>
        </Reveal>
        <div className="mt-12">
          <PlanCards />
        </div>
      </div>
    </section>
  );
}
