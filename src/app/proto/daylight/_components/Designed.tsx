import Image from "next/image";
import Link from "next/link";
import { D05 } from "./assets";
import Reveal from "./Reveal";
import { GlyphBars, GlyphBubble, GlyphSearch, GlyphWave } from "./icons";
import { TOOLS } from "./links";
import base from "../daylight.module.css";
import styles from "../home.module.css";

const GLYPHS = [GlyphSearch, GlyphBubble, GlyphBars, GlyphWave];

/** A clear glass tool icon (D-05 when rendered; a CSS glass tile until then). */
function GlassTile({ i, live }: { i: number; live?: boolean }) {
  const Glyph = GLYPHS[i];
  return (
    <span className={styles.glassTile} aria-hidden>
      {D05[i].ready ? <Image src={D05[i].src} alt="" width={176} height={176} sizes="(max-width: 767px) 68px, 88px" /> : <Glyph />}
      {live ? <i className={styles.liveDot} /> : null}
    </span>
  );
}

/**
 * Section 2: the studio and its lineup. Bold sans with the serif tail on the
 * left, one short paragraph on the right, four thin columns under.
 */
export default function Designed() {
  return (
    <section id="lineup" className={`${base.wrap} ${base.section}`} aria-labelledby="dl-lineup-title" style={{ scrollMarginTop: 56 }}>
      <div className={styles.designed}>
        <Reveal as="h2" id="dl-lineup-title" className={`${base.display} ${styles.h2}`}>
          Designed for stores that sell <em>with less friction.</em>
        </Reveal>
        <Reveal as="p" className={styles.designedCopy} delay={120}>
          Growmerce builds AI tools that plug into Shopify. Growsearch is live; Assistant, Analytics and Voice are next.
        </Reveal>
      </div>
      <div className={styles.cols}>
        {TOOLS.map((t, i) => {
          const inner = (
            <>
              <GlassTile i={i} live={t.live} />
              <h3>{t.name}</h3>
              <p>{t.line}</p>
              <small className={t.live ? styles.liveTag : undefined}>
                <i className={`${base.dot} ${t.live ? base.dotLive : ""}`} />
                {t.live ? "live" : "soon"}
              </small>
            </>
          );
          return (
            <Reveal key={t.name} delay={i * 110}>
              {t.live ? (
                <Link href={t.href} className={styles.col}>
                  {inner}
                </Link>
              ) : (
                <div className={styles.col}>{inner}</div>
              )}
            </Reveal>
          );
        })}
      </div>
      {/* On phones the hero's corner lines live here instead. */}
      <div className={styles.mobileFacts}>
        <p>
          <b className={base.label}>Shopify App Store</b>
          14-day free trial
          <br />
          No card. Billed through Shopify.
        </p>
      </div>
    </section>
  );
}
