import type { Metadata } from "next";
import { PRICING_FAQ } from "@/lib/faqs";
import { PlanCards } from "../_components/Pricing";
import { PLANS } from "../_components/plans";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";

export const metadata: Metadata = { title: "Pricing" };

const TABLE: { k: string; v: [string, string, string] }[] = [
  { k: "Searches per month", v: ["5,000", "20,000", "Unlimited"] },
  { k: "Natural-language search + typo correction", v: ["✓", "✓", "✓"] },
  { k: "Never-a-dead-end recovery", v: ["✓", "✓", "✓"] },
  { k: "AI assistant and follow-ups", v: ["✓", "✓", "✓"] },
  { k: "Add to cart from results", v: ["✓", "✓", "✓"] },
  { k: "Analytics, zero-result list, journey replay", v: ["✓", "✓", "✓"] },
  { k: "Theme matching", v: ["✓", "✓", "✓"] },
  { k: "Monthly", v: ["$49", "$99", "$199"] },
  { k: "Yearly", v: ["$499 (save 15%)", "$1,099 (save 7%)", "$2,199 (save 8%)"] },
];

const COUNTS = [
  { n: "01", t: "One query is one search.", b: "A shopper typing into your storefront's bar and getting results counts once." },
  { n: "02", t: "Follow-ups are free.", b: "“Only under $20” and “show me sunscreen instead” are part of the same session, not new searches. A browsing shopper doesn't burn your allowance." },
  { n: "03", t: "Yearly is the same product, cheaper.", b: "Save between 7% and 15% depending on the tier. Start monthly if you'd rather stay light on your feet." },
];

export default function PricingPage() {
  return (
    <>
      <section className="border-b border-(--hair)">
        <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-24 sm:px-10 lg:pt-24">
          <div className="mx-auto max-w-[760px] text-center">
            <p className="label rise text-(--signal)">Pricing</p>
            <h1 className="h1 rise mt-6" style={{ animationDelay: "70ms" }}>
              Flat price. Whole product.
            </h1>
            <p className="rise mx-auto mt-6 max-w-[54ch] text-[17px] leading-[1.6] text-(--text-2)" style={{ animationDelay: "150ms" }}>
              Every plan has everything. Tiers only change how much searching your shoppers do. 14-day free trial, no card,
              billed through Shopify.
            </p>
          </div>
          <div className="mt-14">
            <PlanCards />
          </div>
        </div>
      </section>

      <section className="paper">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
          <Reveal className="max-w-[720px]">
            <p className="label text-(--paper-2)">Side by side</p>
            <h2 className="h2 mt-4">The only line that changes is the first one.</h2>
          </Reveal>
          <Reveal className="mt-10 overflow-x-auto rounded-[16px] border border-(--paper-line) bg-(--paper-card)">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-(--paper-line)">
                  <th className="px-6 py-4" />
                  {PLANS.map((p) => (
                    <th key={p.name} scope="col" className="px-4 py-4 text-[15px] font-semibold">
                      {p.name}
                      {p.featured ? <span className="label ml-2 rounded-[4px] bg-[#f1ead0] px-1.5 py-1 text-[9.5px] text-[#6f5c06]">Most picked</span> : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TABLE.map((r, i) => (
                  <tr key={r.k} className={i ? "border-t border-(--paper-line)" : ""}>
                    <th scope="row" className="px-6 py-3.5 text-[14.5px] font-normal text-(--paper-2)">
                      {r.k}
                    </th>
                    {r.v.map((v, j) => (
                      <td key={j} className={`mono px-4 py-3.5 text-[13.5px] ${i === 0 ? "font-semibold text-(--paper-text)" : ""}`}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-(--hair)">
        <div className="mx-auto grid max-w-[1320px] gap-14 px-5 py-24 sm:px-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <Reveal>
              <p className="label text-(--signal)">What counts as a search</p>
              <h2 className="h2 mt-4">Counted the way you&apos;d count it.</h2>
            </Reveal>
            <ol className="mt-10 grid gap-6">
              {COUNTS.map((c, i) => (
                <Reveal as="li" key={c.n} delay={i * 70} className="grid grid-cols-[44px_1fr] gap-3">
                  <span className="mono text-[13px] text-(--signal)">{c.n}</span>
                  <div>
                    <p className="text-[17px] font-medium">{c.t}</p>
                    <p className="mt-1.5 text-[15.5px] leading-[1.6] text-(--text-2)">{c.b}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
          <Reveal className="self-start rounded-[16px] border border-(--border) bg-(--surface) p-7 lg:mt-24">
            <p className="label text-(--muted)">If you go over</p>
            <p className="h3 mt-4 text-[26px] leading-tight">Search keeps working. We never switch your storefront off mid-month.</p>
            <p className="mt-4 text-[15.5px] leading-[1.6] text-(--text-2)">
              We&apos;ll tell you you&apos;re trending over and suggest the tier that fits. If it was a one-off spike, nothing
              changes.
            </p>
          </Reveal>
        </div>
      </section>

      <Faq items={PRICING_FAQ} title="Pricing questions." />
      <FinalCta />
    </>
  );
}
