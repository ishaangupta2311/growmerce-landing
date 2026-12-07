"use client";

import { useState } from "react";
import { PLAN_BUY_URL } from "@/components/proto/actions";
import Reveal from "./Reveal";
import Silk from "./Silk";
import { PLANS } from "./plans";
import base from "../daylight.module.css";
import styles from "../pages.module.css";

export default function PricingCards() {
  const [yearly, setYearly] = useState(false);
  return (
    <>
      <div className={styles.seg} data-yearly={yearly} role="group" aria-label="Billing period">
        <span className={styles.segThumb} aria-hidden />
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>
          Monthly
        </button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>
          Yearly<small>save up to 15%</small>
        </button>
      </div>
      <div className={styles.cards}>
        {PLANS.map((p, i) => (
          <Reveal key={p.name} delay={i * 90} className={styles.cardWrap}>
            {p.featured ? (
              <div className={styles.cardSilk} aria-hidden>
                <Silk intensity={0.75} />
              </div>
            ) : null}
            <div className={styles.card}>
              <h2>
                {p.name}
                {p.featured ? <small>most picked</small> : null}
              </h2>
              <p className={styles.fit}>{p.fit}</p>
              <p className={styles.price} aria-live="polite">
                ${(yearly ? p.yearly : p.monthly).toLocaleString("en-US")}
                <small>/ {yearly ? "year" : "month"}</small>
              </p>
              <p className={styles.searches}>{p.searches}</p>
              <a href={PLAN_BUY_URL} target="_blank" rel="noopener noreferrer" className={p.featured ? base.pill : `${base.outline} ${base.outlineLg}`}>
                Start free
              </a>
            </div>
          </Reveal>
        ))}
      </div>
    </>
  );
}
