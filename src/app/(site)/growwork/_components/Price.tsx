"use client";

import { useState, type CSSProperties } from "react";
import EarlyAccess from "../../_tools/EarlyAccess";
import { CTA, PLAN, SOURCE, STEPS, TOOL } from "./copy";
import g from "../growwork.module.css";

/** The price: the slider stops at each size where the price goes up, and says what that size pays. */
export default function Price() {
  const [step, setStep] = useState(0);
  const last = STEPS.length - 1;
  const people = STEPS[step];
  const price = step * PLAN.price;
  return (
    <section className={g.section} id="price" data-em-tone="bone">
      <div className={`${g.wrap} ${g.split}`}>
        <div className={g.say}>
          <p className={g.eyebrow}>Pricing</p>
          <h2>Your First {PLAN.free} Teammates Are On Us</h2>
          <p className={g.line}>
            As your team grows, add <b>{PLAN.pack}</b> more people for just <b>${PLAN.price}</b>/month.
          </p>
        </div>
        <div className={g.price}>
          <output className={g.amount} htmlFor="team-size" aria-live="polite">
            <b>{price ? `$${price}` : "Free"}</b>
            {price ? <span>a month</span> : null}
          </output>
          <label className={g.size} style={{ "--step": step / last } as CSSProperties}>
            <span>
              Up to <b>{people}</b> people
            </span>
            <input id="team-size" type="range" min={0} max={last} step={1} value={step}
              aria-valuetext={`Up to ${people} people: ${price ? `$${price} a month` : "free"}`}
              onChange={(e) => setStep(Number(e.target.value))} />
            <span className={g.stops} aria-hidden>
              {STEPS.map((n, i) => (
                <i key={n} data-on={i <= step ? "" : undefined}>
                  {n}
                </i>
              ))}
            </span>
          </label>
          <p className={g.sumLine}>
            {step ? `${PLAN.free} people free, plus ${step * PLAN.pack} more at $${PLAN.price} for each ${PLAN.pack}.` : `Your first ${PLAN.free} people cost nothing.`}
          </p>
          <EarlyAccess tool={TOOL} source={SOURCE}>{CTA}</EarlyAccess>
        </div>
      </div>
    </section>
  );
}
