import Link from "next/link";
import { PLAN_BUY_URL } from "@/components/proto/actions";
import Reveal from "./Reveal";
import { ArrowIcon } from "./icons";
import { PLANS, TRIAL } from "./plans";
import { href } from "./routes";
import { PillA } from "./ui";
import s from "./gs.module.css";

/** Three glass plan cards. `yearly` flips the price; `full` adds the buy buttons. */
export function PlanCards({ yearly = false, full = false }: { yearly?: boolean; full?: boolean }) {
  // The one-line "fit" only appears on the pricing page itself.
  return (
    <div className={s.plans}>
      {PLANS.map((p, i) => (
        <Reveal key={p.name} className={`ln-glass ${s.plan} ${p.featured ? s.hot : ""}`} delay={i * 90}>
          <div className={s.planTop}>
            <span className={s.planName}>{p.name}</span>
            {p.featured ? <span className={s.tag}>most picked</span> : null}
          </div>
          <p className={s.price}>
            <b>${yearly ? p.yearly.toLocaleString() : p.monthly}</b>
            <span>/ {yearly ? "year" : "month"}</span>
          </p>
          <p className={s.planLine}>{p.searches}</p>
          {full ? <p className={s.planFit}>{p.fit}</p> : null}
          {full ? (
            <PillA href={PLAN_BUY_URL} target="_blank" rel="noopener noreferrer" ghost={!p.featured} small className="mt-6 w-full">
              Start free trial
            </PillA>
          ) : null}
        </Reveal>
      ))}
    </div>
  );
}

export default function PricingTeaser() {
  return (
    <section className={`ln-paper ${s.section}`} aria-labelledby="teaser-title">
      <div className="ln-wrap">
        <Reveal className={s.head}>
          <h2 id="teaser-title" className="ln-h2">
            One flat price. Everything included.
          </h2>
        </Reveal>
        <PlanCards />
        <Reveal as="p" className={s.trial} delay={200}>
          {TRIAL}
        </Reveal>
        <Reveal className="mt-8 flex justify-center" delay={240}>
          <Link href={href.pricing} className="ln-pill ln-pill-ghost ln-pill-sm">
            See pricing
            <ArrowIcon className="size-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
