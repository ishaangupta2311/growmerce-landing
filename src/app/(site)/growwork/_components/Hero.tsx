"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import SceneShell from "@/components/proto/r2/lantern/SceneShell";
import { useScrollProgress } from "../../_components/hooks";
import EarlyAccess from "../../_tools/EarlyAccess";
import { CTA, HERO, SOURCE, TOOL } from "./copy";
import g from "../growwork.module.css";

const Printer = dynamic(() => import("./Printer"), { ssr: false });

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const progress = useScrollProgress(root, "leave");
  return (
    <section ref={root} className={g.hero} data-em-tone="bone">
      <div className={g.heroIn}>
        <div className={g.heroCopy}>
          <p className={g.brand}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logos/growwork-mark.webp" alt="" width={40} height={40} />
            {TOOL} <span>· Early access</span>
          </p>
          <h1 className={g.accent}>Everyone knows<br /> what’s <em>next</em>.</h1>
          <p className={g.lede}>{HERO.line}</p>
          <div className={g.heroCtas}>
            <EarlyAccess tool={TOOL} source={SOURCE}>{CTA}</EarlyAccess>
            <a className={g.more} href="#scene-views">{HERO.more}</a>
          </div>
        </div>
        <div className={g.shot}>
          <SceneShell tone="ember" variant="lens" controls={false} className={g.printer}
            poster="/r2/reel/growwork-printer.webp"
            label="The Spring launch checklist rolls out of a printer. The brief and product photos are done. The new homepage is next.">
            {(runtime) => <Printer {...runtime} progress={progress} />}
          </SceneShell>
        </div>
      </div>
    </section>
  );
}
