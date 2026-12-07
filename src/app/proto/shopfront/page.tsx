import Link from "next/link";
import { HOME_FAQ } from "@/lib/faqs";
import Hero from "./_components/Hero";
import TwoNumbers from "./_components/TwoNumbers";
import Moments from "./_components/Moments";
import FastFirst from "./_components/FastFirst";
import Dashboard from "./_components/Dashboard";
import Install from "./_components/Install";
import CompareStrip from "./_components/CompareStrip";
import PricingCards from "./_components/PricingCards";
import FitCheck from "./_components/FitCheck";
import Faq from "./_components/Faq";
import FinalCta from "./_components/FinalCta";
import Reveal from "./_components/Reveal";
import { SectionHead } from "./_components/ui";
import { href } from "./_components/nav";

export default function ShopfrontHome() {
  return (
    <>
      <Hero />
      <TwoNumbers />
      <Moments />
      <FastFirst />

      {/* S5 Merchant */}
      <section id="merchant" className="deep border-y border-(--line) scroll-mt-20">
        <div className="wrap section">
          <SectionHead eyebrow="For the merchant" title="Every search is a shopper telling you what they want." body="See which searches became orders, which returned nothing, and what to fix first." />
          <div className="mt-10">
            <Dashboard />
          </div>
        </div>
      </section>

      <Install />
      <CompareStrip />

      {/* S8 Pricing */}
      <section id="pricing" className="deep border-y border-(--line)">
        <div className="wrap section">
          <SectionHead align="center" eyebrow="Pricing" title="One flat number. Every plan has everything." body="Tiers only change how much searching your shoppers do. 14-day trial, no card, billed through Shopify." />
          <div className="mt-12">
            <PricingCards />
          </div>
        </div>
      </section>

      {/* S9 Fit */}
      <section className="wrap section">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHead eyebrow="Is it a fit?" title="Honest answer: not every store needs this." body="Under about a hundred products, menus do the job. If search drives your sales, this is for you." />
            <Reveal className="mt-7">
              <Link href={href.fit} className="link text-[15px]">
                Read the honest version →
              </Link>
            </Reveal>
          </div>
          <Reveal delay={80}>
            <FitCheck />
          </Reveal>
        </div>
      </section>

      {/* S10 FAQ */}
      <section className="border-t border-(--line)">
        <div className="wrap section">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead eyebrow="FAQ" title="Questions merchants ask." size="h2-sm" />
              <Reveal className="mt-6">
                <Link href={href.help} className="link text-[15px]">
                  Every answer, in the help centre →
                </Link>
              </Reveal>
            </div>
            <Reveal delay={60}>
              <Faq items={HOME_FAQ.slice(0, 6)} />
            </Reveal>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
