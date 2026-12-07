import type { Metadata } from "next";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { IMG } from "../../../(site)/_components/assets";
import BrightenText from "../_components/BrightenText";
import ContactForm from "../../../(site)/_components/ContactForm";
import Reveal from "../_components/Reveal";
import { Meta } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

export const metadata: Metadata = {
  title: "About: a small studio that ships",
  description: "Growmerce is an ecommerce AI studio. It builds and runs its own tools, one at a time. Founder-led, small team.",
};

const FACTS: [string, string][] = [
  ["Studio", "Ecommerce AI, founder-led"],
  ["Tools", "One live, three on the bench"],
  ["Platform", "Shopify; WooCommerce and BigCommerce next"],
  ["Growsearch", "Live on the Shopify App Store"],
];

export default function EmberAbout() {
  return (
    <>
      <section className={`${s.inkSec} ${s.aboutHero} ${s.secPad}`} data-em-tone="ink">
        <div className={s.wrap}>
          <div className={s.aboutMeta}>
            <Meta k="About" v="Growmerce" />
            <Meta k="Team" v="Founder-led, small" right />
          </div>
          <BrightenText as="h1" className={s.aboutStatement} text="A small studio that ships." />
          <div className={s.photoBand}>
            {IMG.hands.has ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={IMG.hands.src} alt="A shopkeeper's hands wrapping a parcel in brown paper at a wooden counter" width={IMG.hands.w} height={IMG.hands.h} />
            ) : (
              <GrowmerceMark className={s.photoG} />
            )}
          </div>
          <div className={s.aboutGrid}>
            <p className={s.kicker}>Who we are</p>
            <p className={s.aboutP}>Growmerce builds and runs its own AI tools for online stores, one at a time. Each has to earn its keep in real stores before the next one gets built.</p>
            <dl className={s.facts}>
              {FACTS.map(([k, v]) => (
                <div key={k} className={s.fact}>
                  <dt className={s.mono}>{k}</dt>
                  <dd style={{ margin: 0, textAlign: "right" }}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="contact" className={`${s.poster} ${s.contactSec} ${s.secPad} ${s.anchor}`} data-em-tone="poster">
        <div className={`${s.wrap} ${s.contactGrid}`}>
          <Reveal>
            <Meta k="Contact" v="Replies come from a person" />
            <h2 className={s.contactH}>Talk to the person who builds it.</h2>
            <p className={s.contactLine}>A line about your store is plenty.</p>
          </Reveal>
          <Reveal delay={120}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
