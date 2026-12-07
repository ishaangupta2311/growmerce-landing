import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import ContactForm from "../_components/ContactForm";
import { serif } from "../_components/fonts";
import { PLUSH, Slate } from "../_tools/bits";
import Play from "../_tools/Play";
import t from "../_tools/tools.module.css";
import c from "./about.module.css";

export const metadata: Metadata = pageMetadata({
  title: "What is Growmerce",
  description:
    "Growmerce owns, builds and runs practical AI tools for ecommerce. One tool at a time, installed into the store you already have.",
  path: "/about",
});

/* Every word on this page is the live site's (src/app/about and
   src/app/contact), cut down: the five things the company holds to, each
   split at its own punctuation into a name and its small print. */
const HOLD = [
  ["One tool at a time", "Growsearch first, and the next one gets a name when it has customers"],
  ["It installs into the store you already run", "No replatforming, no migration, no AI team"],
  ["Grounded in your catalogue", "The model never invents a product, a price or a promise"],
  ["Every tool reports on itself", "So it is judged on revenue rather than on vibes"],
  ["Priced as a flat monthly number you can cancel", "With no revenue share"],
] as const;

/* About and contact, in the reel's daylight: who Growmerce is (the plush
   points at it), what it holds to, and the form, on the last warm frame. */
export default function AboutReel() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <Play className={c.hero}>
        <div className={`${t.wrap} ${c.heroIn}`}>
          <div className={c.heroCopy}>
            <Slate>What is Growmerce</Slate>
            <h1 className={`${t.h1} ${c.h}`}>
              We build the AI tools store owners actually <em>need</em>
            </h1>
            <p className={c.lede}>Growmerce builds focused AI tools that install directly into the Shopify store you already run.</p>
          </div>
          <div className={c.heroArt} aria-hidden>
            <span className={c.sun} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={c.plush} src={`${PLUSH}/p-point-left.webp`} alt="" width={900} height={900} />
          </div>
        </div>
      </Play>

      <Play className={c.hold}>
        <div className={t.wrap}>
          <Slate>What we hold to</Slate>
          <ol className={c.rows}>
            {HOLD.map(([name, small], i) => (
              <li key={name} className={c.row} style={{ "--k": i } as React.CSSProperties}>
                <span className={c.rowN} aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={c.rowName}>{name}</span>
                <span className={c.rowSmall}>{small}</span>
              </li>
            ))}
          </ol>
        </div>
      </Play>

      <div className={c.contactGround}>
        <Play id="contact" className={c.contact} tone="ink">
          <div className={`${t.wrap} ${c.contactIn}`}>
            <div className={c.contactCopy}>
              <p className={`${t.slate} ${c.onWarm}`}>Contact us</p>
              <h2 className={`${t.h2} ${c.h} ${c.contactH}`}>
                Let&rsquo;s talk about growing <em>your</em> store
              </h2>
              <p className={c.contactLine}>Send us a message. We&rsquo;ll make sure it reaches the right person.</p>
            </div>
            <div className={c.contactForm}>
              <ContactForm />
            </div>
          </div>
        </Play>
      </div>
    </div>
  );
}
