import type { Metadata } from "next";
import CtaBand from "../_components/CtaBand";
import { INCLUDED, PRICING_FAQ, href } from "../../../(site)/_components/data";
import Faq from "../_components/Faq";
import PricingCards from "../_components/PricingCards";
import Reveal from "../_components/Reveal";
import { Meta } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

export const metadata: Metadata = {
  title: "Pricing: one price per store",
  description: "Beacon $49, Compass $99, Atlas $199 a month. 14-day free trial, no card, billed through Shopify.",
};

export default function EmberPricing() {
  return (
    <>
      <section className={`${s.poster} ${s.priceHero}`} data-em-tone="poster">
        <div className={`${s.wrap} ${s.priceHeroIn}`}>
          <div className={s.priceHeroRow}>
            <Meta k="Billing" v="through Shopify" />
            <Meta k="Trial" v="14 days, no card" right />
          </div>
          <h1 className={s.priceHeroH}>One price per store.</h1>
        </div>
      </section>
      <section className={`${s.bone} ${s.priceBody}`} data-em-tone="bone">
        <div className={`${s.wrap} ${s.priceCards}`}>
          <PricingCards />
        </div>
        <div className={s.wrap} style={{ paddingTop: "clamp(72px, 8vw, 120px)" }}>
          <Reveal className={s.included}>
            <p className={s.kicker} style={{ color: "rgba(20,16,16,.7)" }}>
              Every plan
            </p>
            <div>
              <h2 className={s.h3}>Everything included.</h2>
              <ul className={s.incList} style={{ marginTop: 24 }}>
                {INCLUDED.map((it) => (
                  <li key={it} className={s.incItem}>
                    <i aria-hidden />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
      <Faq items={PRICING_FAQ} />
      <CtaBand secondary={{ label: "See Growsearch", href: href.growsearch }} />
    </>
  );
}
