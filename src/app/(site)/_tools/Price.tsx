import type { CSSProperties } from "react";
import { Slate } from "./bits";
import Play from "./Play";
import t from "./tools.module.css";
import s from "./price.module.css";

export type PricePlan = {
  name: string;
  monthly: number;
  /** What the plan gives, each a line under its number. */
  lines: string[];
  /** The plan's own free trial, when the plans' trials differ. */
  trial?: string;
  featured?: boolean;
};

/**
 * A tool's price, as one scene: its three plans, each number as big as
 * three can be, then the line and the small facts under them. The plans
 * are the App Store listing's (src/lib/pricing-plans.ts).
 */
export default function Price({ id, n, name, plans, title, facts = [] }: { id: string; n: string; name: string; plans: PricePlan[]; title: string; facts?: string[] }) {
  return (
    <Play id={id} className={`${t.scene} ${s.price}`}>
      <div className={`${t.wrap} ${s.priceIn}`}>
        <Slate n={n}>{name}</Slate>
        <ul className={s.plans}>
          {plans.map((p, i) => (
            <li key={p.name} className={s.plan} style={{ "--k": i } as CSSProperties}>
              <span className={s.planName}>
                {p.name}
                {p.featured ? <i>Most picked</i> : null}
              </span>
              <span className={s.figNum}>
                <sup>$</sup>
                {p.monthly}
              </span>
              <span className={s.planPer}>a month</span>
              {p.lines.map((l) => (
                <span key={l} className={s.planLine}>
                  {l}
                </span>
              ))}
              {p.trial ? <span className={s.planTrial}>{p.trial}</span> : null}
            </li>
          ))}
        </ul>
        <h2 className={t.h2}>{title}</h2>
        {facts.length ? (
          <ul className={s.facts}>
            {facts.map((f, i) => (
              <li key={f} style={{ "--k": i } as CSSProperties}>
                {f}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Play>
  );
}
