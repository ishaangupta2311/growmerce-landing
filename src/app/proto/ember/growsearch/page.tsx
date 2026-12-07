import type { Metadata } from "next";
import Analytics from "../_components/Analytics";
import CtaBand from "../_components/CtaBand";
import { GROWSEARCH_FAQ, href } from "../../../(site)/_components/data";
import Faq from "../_components/Faq";
import GsHero from "../_components/GsHero";
import GsMoments from "../_components/GsMoments";
import PricingCards from "../_components/PricingCards";
import SearchPanel from "../_components/SearchPanel";
import Steps from "../_components/Steps";
import { SectionHead, TextLink } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

export const metadata: Metadata = {
  title: "Growsearch: search that understands shoppers",
  description: "Shoppers type like they talk. Growsearch finds the product, fixes the typo and never shows an empty page.",
};

export default function EmberGrowsearch() {
  return (
    <>
      <GsHero />
      <SearchPanel />
      <GsMoments />
      <Analytics />
      <Steps kicker="06 / Install" title="Live in minutes." steps={["Install from the App Store", "It matches your theme", "Go live."]} />
      <section className={`${s.poster} ${s.secPad}`} data-em-tone="poster">
        <div className={s.wrap} style={{ position: "relative", zIndex: 2 }}>
          <SectionHead kicker="07 / Pricing" title="One flat price. Everything included.">
            <p className={s.ctaLine}>14-day trial · no card</p>
          </SectionHead>
          <PricingCards toggle={false} compact />
          <div style={{ marginTop: 32 }}>
            {/* On the amber foot of the strip: plum, not sand. */}
            <TextLink href={href.pricing} className={s.onAmber}>
              See pricing
            </TextLink>
          </div>
        </div>
      </section>
      <Faq items={GROWSEARCH_FAQ} />
      <CtaBand />
    </>
  );
}
