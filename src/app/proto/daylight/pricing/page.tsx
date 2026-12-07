import type { Metadata } from "next";
import PricingCards from "../_components/PricingCards";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";
import base from "../daylight.module.css";
import styles from "../pages.module.css";

export const metadata: Metadata = { title: "Pricing" };

const FAQ = [
  { q: "Is there really a free trial?", a: "Yes. 14 days on every plan, no card. Install it, and watch what your own shoppers search for before you decide." },
  { q: "What counts as a search?", a: "One shopper query. Follow-ups in the same conversation, like “only under $20”, are part of that session, not new searches." },
  { q: "What if I go over my plan's searches?", a: "Search keeps working; we never switch your storefront off mid-month. We flag it and suggest the tier that fits." },
];

export default function PricingPage() {
  return (
    <>
      <section className={`${base.wrap} ${styles.pricingHead}`} aria-labelledby="dl-pricing-title">
        <p className={`${base.serif} ${base.rise}`} style={{ fontSize: 30 }}>
          Simple, <em>on purpose.</em>
        </p>
        <h1 id="dl-pricing-title" className={`${base.display} ${base.rise}`} style={{ "--dl-delay": "80ms" } as React.CSSProperties}>
          One flat price.
        </h1>
        <div className={base.rise} style={{ "--dl-delay": "160ms" } as React.CSSProperties}>
          <PricingCards />
        </div>
        <Reveal as="p" className={styles.pricingLine}>
          Every plan has the whole product; tiers only change search volume. 14-day free trial, no card, billed through Shopify.
        </Reveal>
      </section>
      <section className={base.wrap} style={{ paddingBlock: "120px 100px" }} aria-labelledby="dl-pfaq-title">
        <Reveal>
          <h2 id="dl-pfaq-title" className={base.display} style={{ fontSize: "clamp(38px, 4.4vw, 64px)", marginBottom: 32 }}>
            Questions merchants ask.
          </h2>
        </Reveal>
        <Faq items={FAQ} />
      </section>
      <FinalCta />
    </>
  );
}
