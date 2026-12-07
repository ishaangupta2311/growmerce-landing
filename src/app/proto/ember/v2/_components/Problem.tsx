"use client";

import { useMemo } from "react";
import { search } from "@/components/proto/search-engine";
import { SearchIcon } from "../../../../(site)/_components/icons";
import Reveal from "../../_components/Reveal";
import { BarLine, Thumb } from "../../../../(site)/_components/ui";
import s from "../../../../(site)/_components/ember.module.css";
import Em from "./Em";
import v from "../v2.module.css";

/* A real, specific search with a typo and a budget. Word-for-word search
   finds nothing ("cofee" is not a word in any product); Growsearch fixes the
   typo, keeps the price limit and returns coffee things under $50. */
const QUERY = "cofee gear under $50";

/** The problem, shown once: the same words in two search bars. */
export default function Problem() {
  const found = useMemo(() => search(QUERY), []);
  return (
    <section className={`${s.bone} ${s.secPad} ${s.clipX}`} data-em-tone="bone">
      <div className={`${s.wrap} ${v.split}`}>
        <div>
          <p className={s.kicker}>01 / The problem</p>
          <h2 className={v.h2}>
            Shoppers type like they <Em tone="red">talk.</Em>
          </h2>
          <p className={v.body}>Most store search only matches exact words. One typo or a whole sentence, and your shopper sees an empty page.</p>
        </div>

        <div className={v.duo}>
          <Reveal className={v.oldWrap}>
            <div className={v.oldCard}>
              <div className={v.oldK}>Ordinary search</div>
              <div className={v.oldBar}>
                <SearchIcon />
                <span>{QUERY}</span>
              </div>
              <div className={v.oldEmpty}>
                <b>0 results</b>
                <span>No products found.</span>
              </div>
            </div>
          </Reveal>
          <Reveal from="right" delay={260} className={v.newWrap}>
            <div className={v.newCard}>
              <div className={s.cardK}>
                <i className={s.cardDot} />
                With Growsearch
              </div>
              <BarLine query={found.query} count={`${found.products.length} matches`} />
              <div className={s.thumbs}>
                {found.products.slice(0, 4).map((p) => (
                  <Thumb key={p.id} product={p} />
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
