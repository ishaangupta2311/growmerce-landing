"use client";

import { useRef } from "react";
import Phone from "./Phone";
import Reveal from "./Reveal";
import AnalyticsScreen from "./screens/AnalyticsScreen";
import { StaticStoreScreen } from "./screens/StoreScreen";
import { useParallax } from "./motion";
import base from "../daylight.module.css";
import styles from "../home.module.css";

function Column({ factor, caption, delay, children }: { factor: number; caption: string; delay: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useParallax(ref, factor);
  return (
    <Reveal as="figure" className={styles.phoneCol} delay={delay}>
      <div ref={ref} className={styles.phoneWrap}>
        <div className={styles.phoneClip}>
          <Phone>{children}</Phone>
        </div>
        <figcaption>{caption}</figcaption>
      </div>
    </Reveal>
  );
}

/** Section 4: three phones, three moments, five words each. */
export default function ThreePhones() {
  return (
    <section className={`${base.wrap} ${base.section}`} aria-labelledby="dl-three-title">
      <Reveal className={styles.threeHead}>
        <h2 id="dl-three-title" className={`${base.display} ${styles.h2}`} style={{ maxWidth: "none", marginInline: "auto" }}>
          Say it. Find it. Sell it.
        </h2>
      </Reveal>
      <div className={styles.phones}>
        <Column factor={0.08} delay={0} caption="Reads the sentence, not keywords.">
          <StaticStoreScreen query="linen shirt but not white" max={2} />
        </Column>
        <Column factor={0} delay={100} caption="Out of stock? Nearest shelf.">
          <StaticStoreScreen query="kava drinks" max={2} />
        </Column>
        <Column factor={-0.08} delay={200} caption="Shows which searches became orders.">
          <AnalyticsScreen />
        </Column>
      </div>
    </section>
  );
}
