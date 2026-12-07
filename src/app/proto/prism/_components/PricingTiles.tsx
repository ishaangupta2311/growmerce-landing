"use client";

import Link from "next/link";
import { useState } from "react";
import { PLAN_BUY_URL } from "@/components/proto/actions";
import s from "../prism.module.css";
import { ArrowIcon, CheckIcon } from "./icons";
import { href } from "./nav";
import { PLANS, POINTS } from "./plans";
import Reveal from "./Reveal";

export function Segmented({ yearly, onChange }: { yearly: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={`${s.seg} ${s.glass}`} role="group" aria-label="Billing period">
      <span className={`${s.segThumb} ${yearly ? s.segThumbRight : ""}`} aria-hidden />
      <button type="button" className={`${s.segBtn} ${!yearly ? s.segOn : ""}`} aria-pressed={!yearly} onClick={() => onChange(false)}>
        Monthly
      </button>
      <button type="button" className={`${s.segBtn} ${yearly ? s.segOn : ""}`} aria-pressed={yearly} onClick={() => onChange(true)}>
        Yearly <span className={s.save}>save</span>
      </button>
    </div>
  );
}

/**
 * Three glass tiles, Compass inverted to plum. `compact` is the summary used
 * on the home and Growsearch pages: no bullets, no footnote, and each tile
 * is itself the link to the pricing page (round2.md §4.6); `toggle` adds the
 * monthly/yearly control.
 */
export default function PricingTiles({
  compact = false,
  toggle = false,
  title = "One flat price. Everything included.",
  eyebrow = "Pricing",
  id = "pricing",
  heading = true,
}: {
  compact?: boolean;
  toggle?: boolean;
  title?: string;
  eyebrow?: string;
  id?: string;
  /** false: the page already has the headline; show only the control and tiles. */
  heading?: boolean;
}) {
  const [yearly, setYearly] = useState(false);
  return (
    <section className={s.section} id={id} aria-label="Pricing" style={heading ? undefined : { paddingTop: 40 }}>
      <div className={s.wrap}>
        <Reveal className={`${s.head} ${s.headRow}`} style={heading ? undefined : { justifyContent: "center", marginBottom: 28 }}>
          <div style={heading ? undefined : { display: "none" }}>
            <span className={s.eyebrow}>
              <i />
              {eyebrow}
            </span>
            <h2 className={`${s.display} ${s.h2} ${s.headTitle}`} style={{ marginTop: 16 }}>
              {title}
            </h2>
          </div>
          {toggle ? (
            <Segmented yearly={yearly} onChange={setYearly} />
          ) : (
            <Link href={href.pricing} className={s.textLink}>
              See pricing <ArrowIcon />
            </Link>
          )}
        </Reveal>

        <div className={s.plans}>
          {PLANS.map((p, i) => {
            const cls = `${s.plan} ${s.lift} ${p.featured ? `${s.dark} ${s.planOnDark}` : s.glass}`;
            const price = yearly ? p.yearly.toLocaleString() : p.monthly;
            const body = (
              <>
                <div className={s.planHead}>
                  <span className={s.mono} style={{ color: p.featured ? "rgba(255,255,255,.6)" : "var(--mauve)" }}>
                    {p.name}
                  </span>
                  {p.featured ? <span className={`${s.tag} ${s.tagLive}`}>Most picked</span> : null}
                </div>
                <div className={s.planPrice}>
                  <b>${price}</b>
                  <span>/ {yearly ? "year" : "month"}</span>
                </div>
                <p className={s.planFit}>{p.searches}</p>
                {!compact ? (
                  <>
                    <ul className={s.planList}>
                      {POINTS.map((x) => (
                        <li key={x}>
                          <CheckIcon />
                          {x}
                        </li>
                      ))}
                    </ul>
                    <div className={s.planCta}>
                      <a href={PLAN_BUY_URL} target="_blank" rel="noopener noreferrer" className={`${s.pill} ${p.featured ? s.pillOnDark : s.pillPlan}`}>
                        Start free
                      </a>
                    </div>
                  </>
                ) : null}
              </>
            );
            return (
              <Reveal key={p.name} delay={i * 80}>
                {compact ? (
                  <Link href={href.pricing} className={`${cls} ${s.planLink}`} aria-label={`${p.name}, $${price} a ${yearly ? "year" : "month"}: see pricing`}>
                    {body}
                  </Link>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </Reveal>
            );
          })}
        </div>
        {!compact ? (
          <Reveal delay={240}>
            <p className={s.small} style={{ marginTop: 20, textAlign: "center" }}>
              14-day trial · no card · billed through Shopify
            </p>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
