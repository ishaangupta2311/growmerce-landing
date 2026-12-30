import type { CSSProperties, ReactNode } from "react";
import { Slate } from "./bits";
import type { Plan } from "@/lib/pricing-plans";
import ChoosePlan from "./ChoosePlan";
import Play from "./Play";
import t from "./tools.module.css";
import s from "./price.module.css";

export type PricePlan = {
  name: string;
  monthly: number;
  /** What the plan gives, each a line under its number; with `detail`, the first (its allowance) is set darker. */
  lines: string[];
  featured?: boolean;
  /** Sold on more than one platform: the plan gets a button that asks which (ChoosePlan). */
  choice?: Plan;
};

/**
 * A tool's price, as one scene: its three plans, each number as big as
 * three can be. The plans are the App Store listing's
 * (src/lib/pricing-plans.ts).
 *
 * A plan told in one line (Growsearch's searches) has it under its number,
 * and the scene ends on its line in big type and the small facts. Plans with
 * more to them (`detail`: the Agent's minutes and what else sets a plan
 * apart) are set in type alone, no boxes, each plan to one left edge: the
 * allowance first, then what else it gives; and the scene's
 * line heads the scene, at a size that leaves the prices to lead. `slate`
 * off leaves out the scene's small label (the rail still names it); `more`
 * is a last line under it all, and `sub` one under the heading.
 */
export default function Price({ id, n, name, plans, title, sub, facts = [], detail = false, slate = true, more }: { id?: string; n: string; name: string; plans: PricePlan[]; title: string; sub?: string; facts?: string[]; detail?: boolean; slate?: boolean; more?: ReactNode }) {
  return (
    <Play id={id} className={`${t.scene} ${s.price}`}>
      <div className={`${t.wrap} ${s.priceIn}`} data-detail={detail || undefined}>
        {slate ? <Slate n={n}>{name}</Slate> : null}
        {detail ? <h2 className={s.lead}>{title}</h2> : null}
        {sub ? <p className={s.sub}>{sub}</p> : null}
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
              <span className={s.planPer}>{detail ? "per month" : "a month"}</span>
              {detail ? (
                <span className={s.more}>
                  {p.lines.map((l) => (
                    <span key={l} className={s.moreLine}>
                      {l}
                    </span>
                  ))}
                </span>
              ) : (
                p.lines.map((l) => (
                  <span key={l} className={s.planLine}>
                    {l}
                  </span>
                ))
              )}
              {p.choice ? <ChoosePlan plan={p.choice} label="Choose" className={s.choose} /> : null}
            </li>
          ))}
        </ul>
        {detail ? null : <h2 className={t.h2}>{title}</h2>}
        {facts.length ? (
          <ul className={s.facts}>
            {facts.map((f, i) => (
              <li key={f} style={{ "--k": i } as CSSProperties}>
                {f}
              </li>
            ))}
          </ul>
        ) : null}
        {more ? <div className={s.after}>{more}</div> : null}
      </div>
    </Play>
  );
}
