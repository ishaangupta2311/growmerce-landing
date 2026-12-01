import type { Metadata } from "next";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import PricingToggle from "../_components/PricingToggle";
import Reveal from "../_components/Reveal";
import { CheckIcon } from "../_components/icons";
import { INCLUDED } from "../_components/plans";
import pr from "../_components/pages.module.css";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Beacon $49, Compass $99, Atlas $199 a month. Every plan has the whole product; tiers only change search volume. 14-day free trial, no card.",
};

const FAQ = [
  { q: "Is there really a free trial?", a: "Yes. Fourteen days on every plan, no card." },
  { q: "What if I go over my searches?", a: "Search keeps working. We flag it and suggest the tier that fits." },
  { q: "Can I cancel?", a: "Any time, from your dashboard. No revenue share, no per-seat pricing." },
];

export default function PricingPage() {
  return (
    <>
      <section className={`ln-stage ${pr.prHero}`} aria-labelledby="pr-title">
        <div className="ln-curtain" aria-hidden />
        <div className="ln-curtain ln-curtain-b" aria-hidden />
        <div className="ln-floor" aria-hidden />
        <div className="ln-wrap relative z-[3]">
          <div className={`${pr.head} ${pr.prHead} ln-rise`}>
            <span className="ln-eyebrow">
              <i className="ln-dot" aria-hidden />
              Pricing · billed through Shopify
            </span>
            <h1 id="pr-title" className="ln-h1">
              One flat price. Everything included.
            </h1>
          </div>
          <div className="ln-rise" style={{ "--ln-delay": "160ms" } as React.CSSProperties}>
            <PricingToggle />
          </div>
          <p className={`${pr.note} ln-rise`} style={{ "--ln-delay": "320ms" } as React.CSSProperties}>
            Every plan has the whole product; tiers only change search volume.
          </p>
        </div>
        <div className="ln-vignette" aria-hidden />
      </section>

      <section className={`ln-paper ${pr.section}`} aria-labelledby="inc-title">
        <div className="ln-wrap">
          <Reveal className={pr.head}>
            <h2 id="inc-title" className="ln-h2">
              What&apos;s included.
            </h2>
          </Reveal>
          <div className={pr.included}>
            {INCLUDED.map((t, i) => (
              <Reveal key={t} className={`ln-glass ${pr.inc}`} delay={i * 60}>
                <span className={pr.tick}>
                  <CheckIcon />
                </span>
                {t}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Faq items={FAQ} title="Questions about pricing." id="pr-faq" />
      <FinalCta />
    </>
  );
}
