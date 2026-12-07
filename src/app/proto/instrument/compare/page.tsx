import type { Metadata } from "next";
import { COMPARE_FAQ } from "@/lib/faqs";
import SideBySide from "../_components/SideBySide";
import { MatrixTable } from "../_components/CompareMatrix";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";

export const metadata: Metadata = { title: "Growsearch vs the alternatives" };

const HONEST = [
  {
    id: "native",
    k: "Shopify's native search",
    right: "Small catalogues where shoppers type product names. It's free, it's fast, and it's already there.",
    wrong: "It matches words, not meaning. “Linen shirt but not white” is four keywords it can't satisfy at once, so the shopper sees nothing.",
  },
  {
    id: "chatbots",
    k: "Chatbot apps",
    right: "Questions about orders, returns and shipping, where a conversation is the point.",
    wrong: "They sit beside the store in a bubble. The shopper still has to find the search bar, and most never open the chat.",
  },
  {
    id: "enterprise",
    k: "Enterprise search platforms",
    right: "Larger, more complex catalogues with a merchandising team and custom rules to maintain.",
    wrong: "They price for that scale. A store that wants AI search live this week, on a flat monthly price, is paying for platform it won't use.",
  },
  {
    id: "recommendations",
    k: "Recommendation apps",
    right: "Raising order value once a shopper is already on a product page.",
    wrong: "They act after the shopper has found something. Search catches intent earlier, when someone is telling you exactly what they want.",
  },
];

export default function ComparePage() {
  return (
    <>
      <section className="border-b border-(--hair)">
        <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-24 sm:px-10 lg:pt-24">
          <p className="label rise text-(--signal)">Compare</p>
          <h1 className="h1 rise mt-6 max-w-[14ch]" style={{ animationDelay: "70ms" }}>
            Same query. Two instruments.
          </h1>
          <p className="rise mt-6 max-w-[56ch] text-[17px] leading-[1.6] text-(--text-2)" style={{ animationDelay: "150ms" }}>
            Pick a sentence a real shopper might type. On the left, a keyword index. On the right, Growsearch. Same store,
            same products.
          </p>
          <div className="rise mt-12" style={{ animationDelay: "230ms" }}>
            <SideBySide />
          </div>
        </div>
      </section>

      <section className="border-b border-(--hair)">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
          <Reveal className="max-w-[720px]">
            <p className="label text-(--signal)">Capabilities</p>
            <h2 className="h2 mt-4">What each one actually does.</h2>
          </Reveal>
          <Reveal className="mt-10">
            <MatrixTable />
          </Reveal>
        </div>
      </section>

      <section className="border-b border-(--hair) bg-(--stage-2)">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
          <Reveal className="max-w-[720px]">
            <p className="label text-(--signal)">Where each alternative is right</p>
            <h2 className="h2 mt-4">An honest map, including when you don&apos;t need us.</h2>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {HONEST.map((h, i) => (
              <Reveal key={h.id} id={h.id} delay={(i % 2) * 70} className="scroll-mt-24 rounded-[14px] border border-(--border) bg-(--surface) p-6">
                <p className="h3">{h.k}</p>
                <p className="mt-5 text-[15px] leading-[1.6] text-(--text-2)">
                  <span className="label mr-2 text-[10px] text-(--good)">Good for</span>
                  {h.right}
                </p>
                <p className="mt-3 text-[15px] leading-[1.6] text-(--text-2)">
                  <span className="label mr-2 text-[10px] text-(--bad)">Falls short</span>
                  {h.wrong}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Faq items={COMPARE_FAQ} title="Comparison questions." />
      <FinalCta />
    </>
  );
}
