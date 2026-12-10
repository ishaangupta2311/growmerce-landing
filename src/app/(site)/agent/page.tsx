import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../_components/fonts";
import { AGENT_PLANS } from "@/lib/pricing-plans";
import Price from "../_tools/Price";
import Rail from "../_tools/Rail";
import Sheet from "../_tools/Sheet";
import Close from "./_components/Close";
import { ORDER, PRICE, SCENES, sceneNo, type SceneKey } from "./_components/copy";
import Hero from "./_components/Hero";
import { Numbers, Yours } from "./_components/Owner";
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
const PRICE_NO = String(ORDER.length + 1).padStart(2, "0");
/** A scene's tab, as its sheet peeks up under the scene before. */
const tab = (k: SceneKey) => ({ id: SCENES[k].id, n: sceneNo(k), name: SCENES[k].name, dark: SCENES[k].dark });
const PLANS = AGENT_PLANS.map((p) => ({ name: p.name, monthly: p.monthly, lines: [p.minutes, p.more] }));

/* Growmerce Agent, the flagship, as a short film in daylight. It opens on the
   one hand-and-phone shot on the site (the counter hero). Then one shopper's
   visit: they tap the assistant, ask out loud, get pointed to two products,
   have them compared and add one to the cart. Then the cut to the owner: the month in their analytics, and making it theirs. Then the price. Each scene is a sheet
   that slides up over the one before, its tab peeking up while that one plays. */
export default function AgentReel() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <Hero />
      <div className={`${t.film} ${t.sheets}`}>
        <Rail scenes={RAIL} label="The scenes of the visit" />
        <Sheet id={SCENES.tap.id} first>
          <Tap />
        </Sheet>
        <Sheet {...tab("point")}>
          <Point />
        </Sheet>
        <Sheet {...tab("choice")}>
          <Choice />
        </Sheet>
        <Sheet {...tab("cart")}>
          <Cart />
        </Sheet>
        <Sheet {...tab("numbers")}>
          <Numbers />
        </Sheet>
        <Sheet {...tab("yours")}>
          <Yours />
        </Sheet>
        <Sheet id={PRICE.id} n={PRICE_NO} name={PRICE.name}>
          <Price n={PRICE_NO} name={PRICE.name} plans={PLANS} title={PRICE.title} detail slate={false} />
        </Sheet>
      </div>
      <Close />
    </div>
  );
}
