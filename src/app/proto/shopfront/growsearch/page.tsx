import type { Metadata } from "next";
import { FEATURE_ROWS } from "@/app/proto/classic/growsearch/features/rows-data";
import { GROWSEARCH_FAQ } from "@/lib/faqs";
import Storefront from "../_components/Storefront";
import FeatureRows from "../_components/FeatureRows";
import Dashboard from "../_components/Dashboard";
import Install from "../_components/Install";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";
import { SectionHead } from "../_components/ui";

export const metadata: Metadata = {
  title: "Growsearch",
  description: "The search bar, explained: what Growsearch does to a sentence, what it does when you don't stock the thing, and what it shows you afterwards.",
};

export default function GrowsearchPage() {
  const feel = FEATURE_ROWS.filter((r) => r.group === "feel");
  const see = FEATURE_ROWS.filter((r) => r.group === "see");
  return (
    <>
      <section className="wrap pt-16 text-center max-md:pt-10">
        <p className="eyebrow rise text-(--green)">Growsearch · by Growmerce</p>
        <h1 className="h1 rise mx-auto mt-5 max-w-[820px]" style={{ animationDelay: "60ms" }}>
          The search bar, <em>explained</em>.
        </h1>
        <p className="lede rise mx-auto mt-5 max-w-[56ch]" style={{ animationDelay: "120ms" }}>
          One bar. It reads the sentence, finds the nearest real product when the exact one isn&apos;t there, narrows
          when the shopper keeps talking, and reports what it sold. Try it below; everything you type shows up in the
          analytics further down.
        </p>
        <div className="rise-panel mx-auto mt-12 max-w-[1100px]" style={{ animationDelay: "220ms" }}>
          <Storefront id="demo" mode="compact" style={{ height: 600 }} merchant={{ id: "analytics" }} />
        </div>
      </section>

      <section id="features" className="scroll-mt-20">
        <div className="wrap section">
          <SectionHead eyebrow="What your shoppers feel" title="Six things that happen in the bar." body="Each of these is a shopper who would otherwise have left. Watch the footage; then type the same thing into the panel above." />
          <FeatureRows rows={feel} />
        </div>
      </section>

      <section className="deep border-y border-(--line)">
        <div className="wrap section">
          <SectionHead eyebrow="What you see" title="Four things you see afterwards." body="Every search, what the assistant said, what was clicked, what was bought. Then a ranked list of what to fix first." />
          <FeatureRows rows={see} start={7} />
        </div>
      </section>

      <section id="analytics" className="scroll-mt-20">
        <div className="wrap section">
          <SectionHead eyebrow="Analytics" title="Every search is a shopper telling you what they want." body="This is the same dashboard a merchant gets. Your own searches from the panel at the top of this page are in the first group." />
          <Reveal className="mt-10">
            <Dashboard />
          </Reveal>
        </div>
      </section>

      <div className="deep border-t border-(--line)">
        <Install />
      </div>

      <section className="border-t border-(--line)">
        <div className="wrap section">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead eyebrow="FAQ" title="About the bar." size="h2-sm" />
            </div>
            <Reveal delay={60}>
              <Faq items={GROWSEARCH_FAQ} />
            </Reveal>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
