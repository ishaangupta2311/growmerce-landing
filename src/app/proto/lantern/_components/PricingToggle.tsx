"use client";

import { useState } from "react";
import { PlanCards } from "./PricingTeaser";
import pr from "./pages.module.css";

/** Monthly / yearly in a glass pill, and the three cards it drives. */
export default function PricingToggle() {
  const [yearly, setYearly] = useState(false);
  return (
    <>
      <div className="mt-9 flex justify-center">
        <div role="group" aria-label="Billing period" className={`ln-glass ${pr.toggle} ${yearly ? pr.yearly : ""}`}>
          <span className={pr.knob} aria-hidden />
          <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>
            Monthly
          </button>
          <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>
            Yearly
          </button>
        </div>
      </div>
      <PlanCards yearly={yearly} full />
    </>
  );
}
