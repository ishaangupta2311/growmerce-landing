import type { Metadata } from "next";
import { serif } from "../../_components/fonts";
import { AGENT_PLANS } from "@/lib/pricing-plans";
import Price from "../../_tools/Price";
import Rail from "../../_tools/Rail";
import ScrollScenes from "../../_tools/ScrollScenes";
import Close from "../_components/Close";
import { ORDER, PRICE, SCENES } from "../_components/copy";
import Hero from "../_components/Hero";
import { Numbers, Read, Yours } from "../_components/Owner";
import { Cart, Choice, Point, Tap } from "../_components/Visit";
import t from "../../_tools/tools.module.css";

/* A trial of the Agent page whose scenes play as you scroll: each one pins
   and the scroll plays its beats. Not linked and not indexed; /agent is the
   page. */
export const metadata: Metadata = {
  title: "Growmerce Agent (scroll trial)",
  robots: { index: false, follow: false },
};

const RAIL = [...ORDER.map((k) => ({ id: SCENES[k].id, name: SCENES[k].name, dark: SCENES[k].dark })), { id: PRICE.id, name: PRICE.name }];
const PLANS = AGENT_PLANS.map((p) => ({ name: p.name, monthly: p.monthly, lines: [p.minutes, p.more] }));

export default function AgentScrollTrial() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <Hero />
      <div className={t.film}>
        <Rail scenes={RAIL} label="The scenes of the visit" />
        <ScrollScenes>
          <Tap />
          <Point />
          <Choice />
          <Cart />
          <Read />
          <Numbers />
          <Yours />
        </ScrollScenes>
        <Price id={PRICE.id} n={String(ORDER.length + 1).padStart(2, "0")} name={PRICE.name} plans={PLANS} title={PRICE.title} detail slate={false} />
      </div>
      <Close />
    </div>
  );
}
