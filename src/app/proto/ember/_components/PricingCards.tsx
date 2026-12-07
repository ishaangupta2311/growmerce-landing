"use client";

import { useState } from "react";
import { PLAN_BUY_URL } from "@/components/proto/actions";
import { PLANS } from "../../../(site)/_components/data";
import s from "../../../(site)/_components/ember.module.css";

/** Three sand cards on the poster, Compass raised. The toggle is a sand pill. */
export default function PricingCards({ toggle = true, compact = false, className = "" }: { toggle?: boolean; compact?: boolean; className?: string }) {
  const [yearly, setYearly] = useState(false);
  return (
    <div className={className}>
      {toggle ? (
        <div className={s.priceHeroEnd} style={{ marginBottom: 28, justifyContent: "flex-end" }}>
          <div className={s.toggle} role="group" aria-label="Billing period">
            <button type="button" className={`${s.toggleBtn} ${!yearly ? s.toggleOn : ""}`} aria-pressed={!yearly} onClick={() => setYearly(false)}>
              Monthly
            </button>
            <button type="button" className={`${s.toggleBtn} ${yearly ? s.toggleOn : ""}`} aria-pressed={yearly} onClick={() => setYearly(true)}>
              Yearly<span className={s.toggleSave}>save up to 15%</span>
            </button>
          </div>
        </div>
      ) : null}
      <ul className={s.plans}>
        {PLANS.map((p) => (
          <li key={p.name} className={`${s.plan} ${p.featured ? s.planUp : ""}`}>
            {p.featured ? <span className={s.planTag}>Most picked</span> : null}
            <span className={s.planName}>{p.name}</span>
            <div className={s.planPrice}>
              ${yearly ? p.yearly.toLocaleString("en-US") : p.monthly}
              <span className={s.planPer}>/ {yearly ? "year" : "month"}</span>
            </div>
            <p className={s.planLine}>
              {compact ? null : p.fit}
              <span className={s.mono}>
                {p.searches}
                {yearly ? ` · save ${p.save}%` : ""}
              </span>
            </p>
            <a href={PLAN_BUY_URL} target="_blank" rel="noopener noreferrer" className={s.planBtn}>
              Start free trial
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
