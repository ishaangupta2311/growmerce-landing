import type { Metadata } from "next";
import CtaBand from "../_components/CtaBand";
import { href } from "../../../(site)/_components/data";
import Faq from "../_components/Faq";
import Steps from "../_components/Steps";
import { HOME_V2_FAQ, SETUP_STEPS } from "./_components/copy";
import { serif } from "../../../(site)/_components/fonts";
import HeroV2 from "./_components/HeroV2";
import Meet from "./_components/Meet";
import OwnerView from "./_components/OwnerView";
import Price from "./_components/Price";
import Problem from "./_components/Problem";
import Studio from "./_components/Studio";
import v from "./v2.module.css";

export const metadata: Metadata = {
  title: "Growmerce: apps that help your store sell",
  description: "Growmerce builds smart apps for online stores. Growsearch, the first, helps shoppers find what they want, even when they misspell it.",
};

/* Ember home, second pass. Same look, told in the order a store owner asks:
   what is this, what is my problem, how does it fix it, what do I get, how
   hard is it, what does it cost, who is behind it, any catches, go. */
export default function EmberHomeV2() {
  return (
    <div className={`${serif.variable} ${v.page}`}>
      <HeroV2 />
      <Problem />
      <Meet />
      <OwnerView />
      <Steps kicker="04 / Set-up" title="Live in minutes." steps={SETUP_STEPS} />
      <Price />
      <Studio />
      <Faq items={HOME_V2_FAQ} title="Questions store owners ask." />
      <CtaBand title="Try it on your store." line="14 days free. No card." secondary={{ label: "See Growsearch", href: href.growsearch }} />
    </div>
  );
}
