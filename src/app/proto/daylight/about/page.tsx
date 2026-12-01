import type { Metadata } from "next";
import Image from "next/image";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import ContactForm from "../_components/ContactForm";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";
import { D07 } from "../_components/assets";
import { LinkedIn } from "../_components/icons";
import { SOCIAL } from "../_components/links";
import base from "../daylight.module.css";
import styles from "../pages.module.css";

export const metadata: Metadata = { title: "About Growmerce" };

export default function AboutPage() {
  return (
    <>
      <section className={`${base.wrap} ${styles.aboutTop}`} aria-labelledby="dl-about-title">
        <div>
          <h1 id="dl-about-title" className={`${base.serif} ${styles.statement} ${base.rise}`}>
            A small studio that ships.
          </h1>
          <p className={`${styles.aboutCopy} ${base.rise}`} style={{ "--dl-delay": "100ms" } as React.CSSProperties}>
            Growmerce is a founder-led ecommerce AI studio. We build our own tools for Shopify stores and ship the next one only when the last has earned it.
          </p>
          <a href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" className={`${base.arrowlink} ${base.rise}`} style={{ marginTop: 28, "--dl-delay": "180ms" } as React.CSSProperties}>
            <LinkedIn style={{ width: 16, height: 16 }} /> Growmerce on LinkedIn
          </a>
        </div>
        {/* The founder's portrait goes here, 4:5, peach-violet rim. No photograph
            exists in the repo yet, so the frame holds the glass G (D-07) with the
            mark composited over it, as the spec's About visual. */}
        <figure className={`${styles.founder} ${base.rise}`} style={{ "--dl-delay": "120ms" } as React.CSSProperties}>
          {D07.ready ? <Image src={D07.src} alt="" width={D07.width} height={D07.height} priority sizes="440px" className={styles.glassG} /> : null}
          <div className={styles.founderRim} aria-hidden />
          <div className={styles.founderMark} aria-hidden>
            <GrowmerceMark />
          </div>
          <figcaption className={styles.founderCaption}>
            <b className={base.label}>Founder-led</b>
            An ecommerce AI studio
          </figcaption>
        </figure>
      </section>
      <section id="contact" className={`${base.wrap} ${base.section}`} aria-label="Contact" style={{ scrollMarginTop: 56 }}>
        <Reveal>
          <ContactForm />
        </Reveal>
      </section>
      <FinalCta />
    </>
  );
}
