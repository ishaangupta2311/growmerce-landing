import type { Metadata } from "next";
import CtaBand from "./_components/CtaBand";
import Hero from "./_components/Hero";
import Lineup from "./_components/Lineup";
import Moments from "./_components/Moments";
import Statement from "./_components/Statement";
import Steps from "./_components/Steps";

export const metadata: Metadata = {
  title: "Growmerce: the high street of AI tools for ecommerce",
};

/* Home is Growmerce: the studio and its lineup. Growsearch is the live
   example and has its own page. Six sections, about 200 visible words. */
export default function EmberHome() {
  return (
    <>
      <Hero />
      <Lineup />
      <Statement />
      <Moments />
      <Steps kicker="04 / Install" title="In your store in minutes." steps={["Install from the App Store", "It matches your theme", "Go live."]} />
      <CtaBand />
    </>
  );
}
