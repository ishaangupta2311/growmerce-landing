"use client";

import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import s from "../prism.module.css";
import { ArrowIcon } from "./icons";
import Reveal from "./Reveal";

export default function Cta({ title = "Start free today." }: { title?: string }) {
  return (
    <section className={s.sectionTight} aria-label="Start">
      <div className={s.wrap}>
        <Reveal className={`${s.ctaTile} ${s.glass}`}>
          <h2 className={`${s.display} ${s.h2}`}>{title}</h2>
          <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={`${s.pill} ${s.pillLg}`}>
            Install Growsearch <ArrowIcon />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
