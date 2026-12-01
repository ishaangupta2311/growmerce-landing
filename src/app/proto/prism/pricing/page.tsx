import type { Metadata } from "next";
import Cta from "../_components/Cta";
import FactsRow from "../_components/FactsRow";
import Faq from "../_components/Faq";
import { CheckIcon } from "../_components/icons";
import { INCLUDED, PRICING_FAQ } from "../_components/plans";
import PricingTiles from "../_components/PricingTiles";
import Reveal from "../_components/Reveal";
import s from "../prism.module.css";

export const metadata: Metadata = {
  title: "Pricing",
  description: "One price per store. Beacon $49, Compass $99, Atlas $199 a month; 14-day free trial, no card, billed through Shopify.",
};

export default function PricingPage() {
  return (
    <>
      <section className={s.pageTop} aria-label="Pricing">
        <div className={s.wrap}>
          <Reveal className={`${s.head} ${s.centered}`} style={{ marginBottom: 0 }}>
            <span className={s.eyebrow}>
              <i />
              Pricing
            </span>
            <h1 className={`${s.display} ${s.h1}`}>One price per store.</h1>
            <p className={s.lede} style={{ maxWidth: 480 }}>
              Every feature in every plan. Plans differ only by searches a month.
            </p>
          </Reveal>
        </div>
      </section>
      <PricingTiles toggle heading={false} id="plans" />
      <section className={s.sectionTight} style={{ paddingTop: 0 }} aria-label="Facts">
        <FactsRow />
      </section>
      <section className={s.sectionTight} aria-label="Included">
        <div className={s.wrap}>
          <Reveal className={`${s.included} ${s.glass}`}>
            <div>
              <span className={s.eyebrow}>
                <i />
                Included
              </span>
              <h2 className={`${s.display} ${s.h2}`} style={{ marginTop: 14, fontSize: "clamp(30px, 3vw, 44px)" }}>
                Everything, in every plan.
              </h2>
            </div>
            <ul className={s.includedList}>
              {INCLUDED.map((x) => (
                <li key={x}>
                  <CheckIcon />
                  {x}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
      <Faq items={PRICING_FAQ} title="Questions about pricing." />
      <Cta />
    </>
  );
}
