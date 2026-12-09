import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../_components/fonts";
import { AGENT_PLANS } from "@/lib/pricing-plans";
import Price from "../_tools/Price";
import Rail from "../_tools/Rail";
import Close from "./_components/Close";
import { ORDER, PRICE, SCENES } from "./_components/copy";
import Hero from "./_components/Hero";
import { Numbers, Read, Yours } from "./_components/Owner";
import { Cart, Choice, Point, Tap } from "./_components/Visit";
import t from "../_tools/tools.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Growmerce Agent: the shop assistant shoppers talk to",
  description:
    "Growmerce Agent puts a shopping assistant on your store. Shoppers tap to talk, or type. It finds the right product, points to it and adds it to the cart.",
  path: "/agent",
  image: { url: "/og/agent.jpg", width: 1200, height: 630, alt: "Growmerce Agent: every shop needs someone at the counter. A phone shows the plush assistant hearing “Do you have this in black?”" },
});

const RAIL = [...ORDER.map((k) => ({ id: SCENES[k].id, name: SCENES[k].name, dark: SCENES[k].dark })), { id: PRICE.id, name: PRICE.name }];
const PLANS = AGENT_PLANS.map((p) => ({ name: p.name, monthly: p.monthly, lines: [p.minutes, p.more] }));

/* Growmerce Agent, the flagship, as a short film in daylight. It opens on the
   one hand-and-phone shot on the site (the counter hero). Then one shopper's
   visit: they tap the assistant, ask out loud, get pointed to two products,
   have them compared and add one to the cart. Then the cut to the owner: reading the conversation, the month's numbers, and making it theirs. Then the price. */
export default function AgentReel() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <Hero />
      <div className={t.film}>
        <Rail scenes={RAIL} label="The scenes of the visit" />
        <Tap />
        <Point />
        <Choice />
        <Cart />
        <Read />
        <Numbers />
        <Yours />
        <Price id={PRICE.id} n={String(ORDER.length + 1).padStart(2, "0")} name={PRICE.name} plans={PLANS} title={PRICE.title} detail slate={false} />
      </div>
      <Close />
    </div>
  );
}
