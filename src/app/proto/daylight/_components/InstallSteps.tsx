import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import Reveal from "./Reveal";
import { Bag } from "./icons";
import base from "../daylight.module.css";
import home from "../home.module.css";
import styles from "../growsearch.module.css";

const STEPS = ["Install from the App Store.", "It matches your theme.", "Shoppers start talking."];

export default function InstallSteps() {
  return (
    <section className={`${base.wrap} ${base.section}`} aria-labelledby="dl-install-title">
      <Reveal className={styles.head}>
        <h2 id="dl-install-title" className={base.display}>
          Live in minutes, in your theme&apos;s clothes.
        </h2>
        <p>Shopify today; WooCommerce and BigCommerce next.</p>
      </Reveal>
      <div className={styles.installGrid}>
        {STEPS.map((s, i) => (
          <Reveal key={s} className={styles.step} delay={i * 110}>
            <b>0{i + 1}</b>
            <p>{s}</p>
          </Reveal>
        ))}
      </div>
      <Reveal className={styles.installRow}>
        <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={home.badge}>
          <Bag />
          <span>
            <small>Live on the</small>
            <b>Shopify App Store</b>
          </span>
        </a>
      </Reveal>
    </section>
  );
}
