import Link from "next/link";
import { HOME_FAQ } from "@/lib/faqs";
import Hero from "./_components/Hero";
import XRay from "./_components/XRay";
import DeadEnd from "./_components/DeadEnd";
import Assistant from "./_components/Assistant";
import FastFirst from "./_components/FastFirst";
import Ledger from "./_components/Ledger";
import Install from "./_components/Install";
import CompareMatrix from "./_components/CompareMatrix";
import Pricing from "./_components/Pricing";
import FitCheck from "./_components/FitCheck";
import Faq from "./_components/Faq";
import FinalCta from "./_components/FinalCta";
import Reveal from "./_components/Reveal";
import { href } from "./_components/nav";

export default function InstrumentHome() {
  return (
    <>
      <Hero />
      <XRay />
      <DeadEnd />
      <Assistant />
      <FastFirst />
      <Ledger />
      <Install />
      <CompareMatrix />
      <Pricing />
      <section id="fit" className="border-b border-(--hair)">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-28">
          <Reveal>
            <p className="label text-(--signal)">Is it a fit?</p>
            <h2 className="h2 mt-4">Small catalogue? You may not need us yet.</h2>
            <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.6] text-(--text-2)">
              Under about a hundred products, menus do the job. If search is a main road into your store, this is for you.
              Check in thirty seconds, and if it says wait, wait.
            </p>
            <p className="mt-6">
              <Link href={href.fit} className="link text-[14.5px]">
                Read the honest version →
              </Link>
            </p>
          </Reveal>
          <Reveal delay={80}>
            <FitCheck />
          </Reveal>
        </div>
      </section>
      <Faq items={HOME_FAQ.slice(0, 6)} />
      <FinalCta />
    </>
  );
}
