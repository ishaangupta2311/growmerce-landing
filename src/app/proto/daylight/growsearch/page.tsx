import type { Metadata } from "next";
import GsHero from "../_components/GsHero";
import Moments from "../_components/Moments";
import Assistant from "../_components/Assistant";
import Analytics from "../_components/Analytics";
import LinenBand from "../_components/LinenBand";
import InstallSteps from "../_components/InstallSteps";
import PricingTeaser from "../_components/PricingTeaser";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";
import base from "../daylight.module.css";

export const metadata: Metadata = { title: "Growsearch: search that understands shoppers" };

const FAQ = [
  { q: "How is it different from Shopify's search?", a: "Shopify matches keywords. Growsearch reads the whole sentence, so “skincare under $20” returns real products instead of nothing." },
  { q: "What if a shopper asks for something I don't stock?", a: "It offers the nearest shelf you do stock instead of an empty page, and logs the term for you." },
  { q: "How long does setup take?", a: "Install from the Shopify App Store; it matches your theme and indexes your catalogue itself. No developer, no replatforming." },
];

export default function GrowsearchPage() {
  return (
    <>
      <GsHero />
      <Moments />
      <Assistant />
      <Analytics />
      <LinenBand />
      <InstallSteps />
      <PricingTeaser />
      <section className={base.wrap} style={{ paddingBlock: "40px 100px" }} aria-labelledby="dl-faq-title">
        <Reveal>
          <h2 id="dl-faq-title" className={base.display} style={{ fontSize: "clamp(38px, 4.4vw, 64px)", marginBottom: 32 }}>
            Questions merchants ask.
          </h2>
        </Reveal>
        <Faq items={FAQ} />
      </section>
      <FinalCta />
    </>
  );
}
