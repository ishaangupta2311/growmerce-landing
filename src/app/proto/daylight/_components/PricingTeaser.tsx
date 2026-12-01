import Link from "next/link";
import { PLAN_BUY_URL } from "@/components/proto/actions";
import Reveal from "./Reveal";
import Silk from "./Silk";
import { Arrow } from "./icons";
import { href } from "./links";
import { PLANS } from "./plans";
import base from "../daylight.module.css";
import styles from "../growsearch.module.css";

/** Three white cards, the silk only behind Compass. */
export default function PricingTeaser() {
  return (
    <section className={`${base.wrap} ${base.section}`} aria-labelledby="dl-teaser-title">
      <Reveal className={styles.head}>
        <h2 id="dl-teaser-title" className={base.display}>
          One flat price. Everything included.
        </h2>
      </Reveal>
      <div className={styles.teaser}>
        {PLANS.map((p, i) => (
          <Reveal key={p.name} delay={i * 90} style={{ position: "relative" }}>
            {p.featured ? (
              <div className={styles.teaserSilk} aria-hidden>
                <Silk intensity={0.7} />
              </div>
            ) : null}
            <div className={styles.teaserCard}>
              <h3>
                {p.name}
                {p.featured ? <small>most picked</small> : null}
              </h3>
              <p className={styles.price}>
                ${p.monthly}
                <small>/mo</small>
              </p>
              <p>{p.searches}</p>
              <a href={PLAN_BUY_URL} target="_blank" rel="noopener noreferrer" className={`${p.featured ? base.pill : base.outline} ${p.featured ? base.pillSm : ""}`} style={{ marginTop: 22, width: "100%", height: 44 }}>
                Start free
              </a>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className={styles.teaserRow}>
        <span className={base.small}>14-day free trial, no card.</span>
        <Link href={href.pricing} className={base.arrowlink}>
          See pricing <Arrow />
        </Link>
      </Reveal>
    </section>
  );
}
