import { href } from "../../../../(site)/_components/data";
import PricingCards from "../../_components/PricingCards";
import { SectionHead, TextLink } from "../../../../(site)/_components/ui";
import s from "../../../../(site)/_components/ember.module.css";
import Em from "./Em";
import v from "../v2.module.css";

/** The live plans (src/components/site/PricingPlans.tsx) on the poster, as on the Growsearch page. */
export default function Price() {
  return (
    <section className={`${s.poster} ${s.secPad}`} data-em-tone="poster">
      <div className={`${s.wrap} ${v.above}`}>
        <SectionHead
          kicker="05 / Price"
          title={
            <>
              Free for 14 days. Then from <Em>$49</Em> a month.
            </>
          }
        >
          <p className={v.headLine}>No card to start. We never take a cut of your sales.</p>
        </SectionHead>
        <PricingCards toggle={false} compact />
        <div className={v.priceMore}>
          {/* On the amber foot of the poster: plum, not sand. */}
          <TextLink href={href.pricing} className={s.onAmber}>
            See pricing
          </TextLink>
        </div>
      </div>
    </section>
  );
}
