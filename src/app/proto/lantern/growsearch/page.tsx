import type { Metadata } from "next";
import Link from "next/link";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import Analytics from "../_components/Analytics";
import Assistant from "../_components/Assistant";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Install from "../_components/Install";
import Moments from "../_components/Moments";
import PricingTeaser from "../_components/PricingTeaser";
import SearchDemo from "../_components/SearchDemo";
import { href } from "../_components/routes";
import { PillA, ShopifyBag } from "../_components/ui";
import s from "../_components/gs.module.css";

export const metadata: Metadata = {
  title: "Growsearch: search that understands shoppers",
  description: "Type the way you'd ask a shop assistant. Growsearch finds the product, fixes the typo and never shows an empty page.",
};

const FAQ = [
  { q: "Does it replace my native search?", a: "It replaces the bar itself; your theme and checkout stay put." },
  { q: "What about typos and unstocked items?", a: "Typos are fixed. Unstocked items go to the nearest shelf you stock." },
  { q: "How is it billed?", a: "Through Shopify, monthly or yearly, after fourteen free days." },
];

export default function GrowsearchPage() {
  return (
    <>
      <section className={`ln-stage ${s.hero}`} aria-labelledby="gs-title">
        <div className="ln-curtain" aria-hidden />
        <div className="ln-curtain ln-curtain-b" aria-hidden />
        <div className="ln-floor" aria-hidden />
        <div className={`ln-wrap ${s.heroCopy}`}>
          <span className="ln-eyebrow ln-rise">
            <i className="ln-dot" aria-hidden />
            Growsearch · live on Shopify
          </span>
          <h1 className="ln-h1 ln-rise mt-6" style={{ "--ln-delay": "80ms" } as React.CSSProperties}>
            Search that understands shoppers.
          </h1>
          <p className={`ln-body ln-rise ${s.heroSub}`} style={{ "--ln-delay": "180ms" } as React.CSSProperties}>
            Type the way you&apos;d ask a shop assistant. Growsearch finds the product, fixes the typo and never shows an empty page.
          </p>
          <div className={`ln-rise ${s.ctas}`} style={{ "--ln-delay": "280ms" } as React.CSSProperties}>
            <PillA href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer">
              <ShopifyBag />
              Install on Shopify
            </PillA>
            <Link href={href.try} className="ln-pill ln-pill-ghost">
              Try it on your store
            </Link>
          </div>
        </div>
        <div className={`ln-wrap ${s.panelWrap} ln-rise`} style={{ "--ln-delay": "420ms" } as React.CSSProperties}>
          <SearchDemo />
        </div>
        <div className="ln-vignette" aria-hidden />
      </section>
      <Moments />
      <Assistant />
      <Analytics />
      <Install />
      <PricingTeaser />
      <Faq items={FAQ} />
      <FinalCta title="Install Growsearch." line="Free for 14 days." />
    </>
  );
}
