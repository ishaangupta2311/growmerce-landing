"use client";

import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import s from "../prism.module.css";
import Img from "./Img";
import PlatformMarks from "./PlatformMarks";
import Reveal from "./Reveal";

const STEPS = [
  { n: "01", t: "Install from the App Store." },
  { n: "02", t: "Switch it on." },
  { n: "03", t: "Your search bar is Growsearch." },
];

export default function Install() {
  return (
    <section className={s.section} id="install" aria-label="Install">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <span className={s.eyebrow}>
            <i />
            Setup
          </span>
          <h2 className={`${s.display} ${s.h2} ${s.headTitle}`}>Live in minutes.</h2>
          <p className={s.lede} style={{ maxWidth: 520 }}>
            It matches your theme automatically.
          </p>
        </Reveal>
        <div className={s.steps}>
          {STEPS.map((x, i) => (
            <Reveal key={x.n} delay={i * 80} className={`${s.step} ${s.glass} ${s.lift}`}>
              <span className={s.stepN}>{x.n}</span>
              <span className={`${s.display}`} style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>
                {x.t}
              </span>
            </Reveal>
          ))}
        </div>
        <Reveal delay={240} className={`${s.tile} ${s.irisTile} ${s.lift}`} style={{ marginTop: 14, minHeight: 0 }}>
          <div className={s.tileRow}>
            <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={s.badge}>
              <Img src="/img/logos/shopify-bag.svg" alt="" />
              <span>
                <small>Available on the</small>
                <b>Shopify App Store</b>
              </span>
            </a>
            <PlatformMarks />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
