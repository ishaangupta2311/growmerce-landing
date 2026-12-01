import Phone from "./Phone";
import Reveal from "./Reveal";
import { StaticStoreScreen } from "./screens/StoreScreen";
import base from "../daylight.module.css";
import styles from "../growsearch.module.css";

const MOMENTS = [
  { h: "Say it how you'd say it.", p: "A sentence in, products out. Price, colour and exclusions, all read.", q: "something warm for a rainy commute" },
  { h: "Never a dead end.", p: "Nothing in stock? It offers the nearest shelf, not an empty page.", q: "kava drinks" },
  { h: "Narrow by talking.", p: "“Only under $30” narrows what's on screen. No filters, no starting over.", q: "gift for someone who loves coffee", follow: "only under $30" },
];

/** Three phones, three moments; a snap scroller where they do not all fit.
    Each phone is cropped to its first row of results, so what is visible is
    full and legible, and the rest is implied. */
export default function Moments() {
  return (
    <section className={`${base.wrap} ${base.section}`} aria-label="What Growsearch does">
      <div className={styles.moments}>
        {MOMENTS.map((m, i) => (
          <Reveal key={m.h} as="article" className={styles.moment} delay={i * 100}>
            <div className={styles.momentPhone}>
              <div className={styles.clip}>
                <Phone>
                  <StaticStoreScreen query={m.q} followUp={m.follow} max={2} />
                </Phone>
              </div>
            </div>
            <h3>{m.h}</h3>
            <p>{m.p}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
