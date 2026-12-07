import type { Metadata } from "next";
import { PRICING_FAQ } from "@/lib/faqs";
import PricingCards from "../_components/PricingCards";
import { PLANS } from "../_components/plans";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";
import { SectionHead } from "../_components/ui";
import { Check } from "../_components/icons";

export const metadata: Metadata = {
  title: "Pricing",
  description: "One flat number. Every plan has everything; tiers only change how much searching your shoppers do. 14-day trial, no card, billed through Shopify.",
};

const COUNTS = [
  { h: "One shopper, one question", p: "A search is one query typed into your storefront's bar: “linen shirt but not white” is one search, however long the sentence." },
  { h: "Follow-ups are free", p: "“Only under $20”, “in black”, “show me sunscreens instead”: refinements in the same conversation belong to that search. A browsing shopper never burns your allowance." },
  { h: "Going over never switches you off", p: "Search keeps working. We'll flag that you're trending over and suggest the tier that fits; if it was a one-off spike, nothing changes." },
];

const TABLE: { label: string; values: [string, string, string] }[] = [
  { label: "Searches a month", values: ["5,000", "20,000", "Unlimited"] },
  { label: "Analytics and journey replay", values: ["✓", "✓", "✓"] },
  { label: "Theme matching", values: ["✓", "✓", "✓"] },
  { label: "Trial", values: ["14 days, no card", "14 days, no card", "14 days, no card"] },
];

export default function PricingPage() {
  return (
    <>
      <section className="deep border-b border-(--line)">
        <div className="wrap pt-16 pb-24 text-center max-md:pt-10 max-md:pb-16">
          <p className="eyebrow rise text-(--green)">Pricing</p>
          <h1 className="h1 rise mx-auto mt-5 max-w-[820px]" style={{ animationDelay: "60ms" }}>
            One flat number. Every plan has <em>everything</em>.
          </h1>
          <p className="lede rise mx-auto mt-5 max-w-[52ch]" style={{ animationDelay: "120ms" }}>
            Tiers only change how much searching your shoppers do. 14-day trial, no card, billed through Shopify.
          </p>
          <div className="mt-12">
            <PricingCards />
          </div>
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="What counts" title="What counts as a search." />
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {COUNTS.map((c, i) => (
            <Reveal key={c.h} delay={i * 60} className="border-t border-(--line-strong) pt-6">
              <h3 className="h3 text-[20px]">{c.h}</h3>
              <p className="mt-3 text-[15.5px] leading-[1.55] text-(--ink-2)">{c.p}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="deep border-y border-(--line)">
        <div className="wrap section-tight">
          <Reveal className="mx-auto max-w-[760px] text-center">
            <p className="eyebrow text-(--green)">Over your plan</p>
            <h2 className="h2-sm mt-5">Search keeps working. Always.</h2>
            <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">
              We never switch your storefront off mid-month. Go over your plan&apos;s searches and the bar keeps answering;
              we flag that you are trending over and suggest the tier that fits. If it was a one-off spike, nothing changes.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="Side by side" title="The three tiers, in one table." />
        <Reveal className="mt-10 overflow-x-auto rounded-[16px] border border-(--line) bg-(--surface)">
          <table className="w-full min-w-[640px] border-collapse text-[14.5px]">
            <thead>
              <tr>
                <th className="border-b border-(--line-strong) px-5 py-4 text-left font-medium text-(--ink-3)" />
                {PLANS.map((p) => (
                  <th key={p.id} className={`border-b border-(--line-strong) px-5 py-4 text-left ${p.featured ? "bg-(--paper-deep)" : ""}`}>
                    <span className="h3 text-[18px]">{p.name}</span>
                    <span className="mt-1 block text-[13px] font-normal text-(--ink-3)">
                      ${p.monthly}/month · ${p.yearly.toLocaleString("en-US")}/year
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE.map((r) => (
                <tr key={r.label} className="border-b border-(--line) last:border-b-0">
                  <th scope="row" className="px-5 py-3.5 text-left font-medium text-(--ink)">
                    {r.label}
                  </th>
                  {r.values.map((v, i) => (
                    <td key={i} className={`px-5 py-3.5 text-(--ink-2) ${PLANS[i].featured ? "bg-(--paper-deep)/60" : ""}`}>
                      {v === "✓" ? <Check className="text-(--green)" /> : v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      <section className="border-t border-(--line)">
        <div className="wrap section">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead eyebrow="FAQ" title="Pricing and the trial." size="h2-sm" />
            </div>
            <Reveal delay={60}>
              <Faq items={PRICING_FAQ} />
            </Reveal>
          </div>
        </div>
      </section>

      <FinalCta title="Try it on your own catalogue first." body="Type your store URL. We draw the bar on your storefront in about twenty seconds, before you install anything." />
    </>
  );
}
