"use client";

import Image from "next/image";
import { useRef } from "react";
import { productImage } from "@/components/proto/catalog";
import { D09 } from "./assets";
import Reveal from "./Reveal";
import { useInView } from "./motion";
import base from "../daylight.module.css";
import styles from "../growsearch.module.css";

const SHIRTS = ["linen-shirt-white", "linen-shirt-sage", "linen-shirt-sky", "linen-shirt-sand", "linen-shirt-black"];

/**
 * The linen band: five shirts, the chips pin to the picture as it scrolls in,
 * and the white one steps back. D-09 is the flat-lay photograph; until it
 * lands, the catalogue's own cut-outs are laid on a white surface.
 */
export default function LinenBand() {
  const ref = useRef<HTMLDivElement>(null);
  const pinned = useInView(ref, 0.5);
  return (
    <section className={`${base.wrap} ${base.section}`} aria-labelledby="dl-linen-title">
      <Reveal className={styles.head}>
        <h2 id="dl-linen-title" className={base.display}>
          Reads “not white”.
        </h2>
      </Reveal>
      <div ref={ref} className={`${styles.linen} ${pinned ? styles.pinned : ""}`}>
        {D09.ready ? (
          <>
            <Image src={D09.src} alt={D09.alt} fill sizes="(max-width: 1023px) 100vw, 1296px" />
            <div className={styles.veil} aria-hidden />
          </>
        ) : null}
        {!D09.ready ? (
          <div className={styles.lay} aria-hidden>
            {SHIRTS.map((id) => (
              <div key={id} className={`${styles.shirt} ${pinned && id === "linen-shirt-white" ? styles.out : ""}`}>
                <Image src={productImage(id)} alt="" fill sizes="(max-width: 767px) 30vw, 240px" />
              </div>
            ))}
          </div>
        ) : null}
        <div className={styles.linenChips} aria-hidden>
          <span className={`${base.chip} ${base.chipGlass}`}>linen shirt</span>
          <span className={`${base.chip} ${base.chipGlass}`} style={{ color: "var(--dl-rose-ink)" }}>
            not white
          </span>
        </div>
      </div>
    </section>
  );
}
