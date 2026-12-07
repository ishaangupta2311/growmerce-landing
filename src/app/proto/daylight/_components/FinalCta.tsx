"use client";

import { useEffect, useRef } from "react";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import Silk, { type SilkHandle } from "./Silk";
import { Arrow } from "./icons";
import { useInView } from "./motion";
import base from "../daylight.module.css";
import styles from "../home.module.css";

/** The closing line, the silk again, small; it ripples as the button enters. */
export default function FinalCta({ title = "Start free. No card.", label = "Install Growsearch" }: { title?: string; label?: string }) {
  const btn = useRef<HTMLAnchorElement>(null);
  const silk = useRef<SilkHandle>(null);
  const inView = useInView(btn, 0.9);
  useEffect(() => {
    if (!inView) return;
    silk.current?.poke(0.5, 0.45, 0.12);
    const t = window.setTimeout(() => silk.current?.flush(), 250);
    return () => window.clearTimeout(t);
  }, [inView]);
  return (
    <section className={styles.cta} aria-labelledby="dl-cta-title">
      <Silk ref={silk} className={styles.ctaSilk} intensity={0.85} />
      <div className={`${styles.ctaIn} ${base.wrap}`}>
        <h2 id="dl-cta-title" className={base.display}>
          {title}
        </h2>
        <a ref={btn} href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={base.pill}>
          {label} <Arrow />
        </a>
      </div>
    </section>
  );
}
