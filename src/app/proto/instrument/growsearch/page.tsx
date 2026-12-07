import type { Metadata } from "next";
import { GROWSEARCH_FAQ } from "@/lib/faqs";
import { FEATURE_ROWS } from "@/app/proto/classic/growsearch/features/rows-data";
import CompactDemo from "../_components/CompactDemo";
import VideoRow from "../_components/VideoRow";
import Ledger from "../_components/Ledger";
import Install from "../_components/Install";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";
import { XRaySentence } from "../_components/XRay";

export const metadata: Metadata = { title: "Growsearch, taken apart" };

const feel = FEATURE_ROWS.filter((r) => r.group === "feel");
const see = FEATURE_ROWS.filter((r) => r.group === "see");

export default function GrowsearchPage() {
  return (
    <>
      <section className="border-b border-(--hair)">
        <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-20 sm:px-10 lg:pt-24">
          <p className="label rise text-(--signal)">Growsearch · by Growmerce</p>
          <h1 className="h1 rise mt-6 max-w-[16ch]" style={{ animationDelay: "70ms" }}>
            The search bar, taken apart.
          </h1>
          <p className="rise mt-6 max-w-[58ch] text-[17px] leading-[1.6] text-(--text-2)" style={{ animationDelay: "150ms" }}>
            Ten things it does: six your shoppers feel in the bar, four you see in the dashboard. Try the bar first. It&apos;s
            running against a real 43-product catalogue.
          </p>
          <div className="rise mt-12" style={{ animationDelay: "230ms" }}>
            <CompactDemo />
          </div>
        </div>
      </section>

      <section className="border-b border-(--hair) bg-(--stage-2)">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-10">
          <p className="label text-(--muted)">One sentence, read</p>
          <div className="mt-6 text-[clamp(30px,5vw,64px)]">
            <XRaySentence sentence="linen shirt but not white, under $35" />
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-16">
        <div className="mx-auto max-w-[1320px] px-5 pt-24 sm:px-10">
          <Reveal className="max-w-[720px]">
            <p className="label text-(--signal)">What your shoppers feel</p>
            <h2 className="h2 mt-4">Six things that happen in the bar.</h2>
          </Reveal>
          <div className="mt-10">
            {feel.map((r, i) => (
              <VideoRow key={r.title} eyebrow={r.eyebrow} title={r.title} bullets={r.bullets} video={r.videoSrc ?? "/video/growsearch-overview"} index={i + 1} flip={i % 2 === 1} />
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-12 sm:px-10">
          <Reveal className="max-w-[720px]">
            <p className="label text-(--signal)">What you see</p>
            <h2 className="h2 mt-4">Four things that happen in the dashboard.</h2>
          </Reveal>
          <div className="mt-10">
            {see.map((r, i) => (
              <VideoRow key={r.title} eyebrow={r.eyebrow} title={r.title} bullets={r.bullets} video={r.videoSrc ?? "/video/growsearch-overview"} index={i + 7} flip={i % 2 === 1} />
            ))}
          </div>
        </div>
      </section>

      <div id="analytics" className="scroll-mt-16">
        <Ledger id="analytics-ledger" />
      </div>
      <Install />
      <Faq items={GROWSEARCH_FAQ} title="About the product." />
      <FinalCta />
    </>
  );
}
